const db = require("../db");

exports.initiatePay = async (req, res) => {
  try {
    const { merchant_uid, amount } = req.body;
    if (!merchant_uid || !amount)
      return res
        .status(400)
        .json({ error: "merchant_uid and amount required" });

    const [rows] = await db.execute(
      "SELECT merchant_id, merchant_uid, merchant_name FROM merchant WHERE merchant_uid = ?",
      [merchant_uid]
    );
    if (!rows.length)
      return res.status(404).json({ error: "Merchant not found" });

    // Return merchant details to frontend; frontend will navigate to payment method selection
    res.json({ merchant: rows[0], amount });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Internal server error" });
  }
};

exports.processPayment = async (req, res) => {
  const conn = await db.getConnection();
  try {
    const validators = require("../helpers/validators");
    const verrs = validators.validatePaymentPayload(req.body);
    if (verrs.length) return res.status(400).json({ error: verrs.join("; ") });
    const { payment_method = "DEBIT", merchant_uid, amount } = req.body;

    // Find merchant
    const [mrows] = await conn.execute(
      "SELECT merchant_id, account_balance FROM merchant WHERE merchant_uid = ?",
      [merchant_uid]
    );
    if (!mrows.length)
      return res.status(404).json({ error: "Merchant not found" });
    const merchant = mrows[0];

    const amt = Number(amount);

    if (String(payment_method).toUpperCase() === "DEBIT") {
      const { card_number, expiry_month, expiry_year, cvv } = req.body;
      if (!card_number || !expiry_month || !expiry_year || !cvv)
        return res.status(400).json({ error: "Missing debit card fields" });

      // Find debit card
      const [crows] = await conn.execute(
        `SELECT dc.card_id, dc.balance, dc.cvv, dc.expiry_month, dc.expiry_year, dc.customer_id, dc.account_number
         FROM debit_card dc WHERE dc.card_number = ?`,
        [card_number]
      );
      if (!crows.length)
        return res.status(404).json({ error: "Card not found" });
      const card = crows[0];

      // validations
      if (String(card.cvv) !== String(cvv)) {
        const [tres] = await conn.execute(
          `INSERT INTO transactions (merchant_id, customer_id, account_number, payment_method, amount, status) VALUES (?,?,?,?,?,?)`,
          [
            merchant.merchant_id,
            card.customer_id,
            card.account_number,
            "DEBIT",
            amt,
            "FAILED_INVALID_CREDENTIALS",
          ]
        );
        return res
          .status(400)
          .json({ error: "Invalid CVV", transaction_id: tres.insertId });
      }
      if (
        Number(card.expiry_month) !== Number(expiry_month) ||
        Number(card.expiry_year) !== Number(expiry_year)
      ) {
        const [tres] = await conn.execute(
          `INSERT INTO transactions (merchant_id, customer_id, account_number, payment_method, amount, status) VALUES (?,?,?,?,?,?)`,
          [
            merchant.merchant_id,
            card.customer_id,
            card.account_number,
            "DEBIT",
            amt,
            "FAILED_INVALID_EXPIRY",
          ]
        );
        return res.status(400).json({
          error: "Card expiry mismatch",
          transaction_id: tres.insertId,
        });
      }

      if (card.balance < amt) {
        await conn.execute(
          `INSERT INTO transactions (merchant_id, customer_id, account_number, payment_method, amount, status) VALUES (?,?,?,?,?,?)`,
          [
            merchant.merchant_id,
            card.customer_id,
            card.account_number,
            "DEBIT",
            amt,
            "FAILED_INSUFFICIENT_FUNDS",
          ]
        );
        return res.status(400).json({ error: "Insufficient funds" });
      }

      await conn.beginTransaction();
      const newCardBalance = (Number(card.balance) - amt).toFixed(2);
      await conn.execute(
        "UPDATE debit_card SET balance = ? WHERE card_id = ?",
        [newCardBalance, card.card_id]
      );

      const newMerchantBalance = (
        Number(merchant.account_balance || 0) + amt
      ).toFixed(2);
      await conn.execute(
        "UPDATE merchant SET account_balance = ? WHERE merchant_id = ?",
        [newMerchantBalance, merchant.merchant_id]
      );

      const [tres] = await conn.execute(
        `INSERT INTO transactions (merchant_id, customer_id, account_number, payment_method, amount, status) VALUES (?,?,?,?,?,?)`,
        [
          merchant.merchant_id,
          card.customer_id,
          card.account_number,
          "DEBIT",
          amt,
          "SUCCESS",
        ]
      );

      await conn.commit();
      return res.json({ transaction_id: tres.insertId, status: "SUCCESS" });
    }

    if (String(payment_method).toUpperCase() === "CREDIT") {
      const { card_number, expiry_month, expiry_year, cvv } = req.body;
      if (!card_number || !expiry_month || !expiry_year || !cvv)
        return res.status(400).json({ error: "Missing credit card fields" });

      // find credit card
      const [crow] = await conn.execute(
        `SELECT cc.card_id, cc.credit_limit, cc.outstanding, cc.cvv, cc.expiry_month, cc.expiry_year, cc.customer_id, cc.account_number
         FROM credit_card cc WHERE cc.card_number = ?`,
        [card_number]
      );
      if (!crow.length)
        return res.status(404).json({ error: "Credit card not found" });
      const ccard = crow[0];

      if (String(ccard.cvv) !== String(cvv)) {
        const [tres] = await conn.execute(
          `INSERT INTO transactions (merchant_id, customer_id, account_number, payment_method, amount, status) VALUES (?,?,?,?,?,?)`,
          [
            merchant.merchant_id,
            ccard.customer_id,
            ccard.account_number,
            "CREDIT",
            amt,
            "FAILED_INVALID_CREDENTIALS",
          ]
        );
        return res
          .status(400)
          .json({ error: "Invalid CVV", transaction_id: tres.insertId });
      }
      if (
        Number(ccard.expiry_month) !== Number(expiry_month) ||
        Number(ccard.expiry_year) !== Number(expiry_year)
      ) {
        const [tres] = await conn.execute(
          `INSERT INTO transactions (merchant_id, customer_id, account_number, payment_method, amount, status) VALUES (?,?,?,?,?,?)`,
          [
            merchant.merchant_id,
            ccard.customer_id,
            ccard.account_number,
            "CREDIT",
            amt,
            "FAILED_INVALID_EXPIRY",
          ]
        );
        return res.status(400).json({
          error: "Card expiry mismatch",
          transaction_id: tres.insertId,
        });
      }

      const outstandingBefore = Number(ccard.outstanding || 0);
      const limit = Number(ccard.credit_limit || 0);
      if (outstandingBefore + amt > limit) {
        await conn.execute(
          `INSERT INTO transactions (merchant_id, customer_id, account_number, payment_method, amount, status) VALUES (?,?,?,?,?,?)`,
          [
            merchant.merchant_id,
            ccard.customer_id,
            ccard.account_number,
            "CREDIT",
            amt,
            "FAILED_INSUFFICIENT_CREDIT",
          ]
        );
        return res.status(400).json({ error: "Credit limit exceeded" });
      }

      await conn.beginTransaction();
      const newOutstanding = (outstandingBefore + amt).toFixed(2);
      await conn.execute(
        "UPDATE credit_card SET outstanding = ? WHERE card_id = ?",
        [newOutstanding, ccard.card_id]
      );

      const newMerchantBalance2 = (
        Number(merchant.account_balance || 0) + amt
      ).toFixed(2);
      await conn.execute(
        "UPDATE merchant SET account_balance = ? WHERE merchant_id = ?",
        [newMerchantBalance2, merchant.merchant_id]
      );

      const [tres] = await conn.execute(
        `INSERT INTO transactions (merchant_id, customer_id, account_number, payment_method, amount, status) VALUES (?,?,?,?,?,?)`,
        [
          merchant.merchant_id,
          ccard.customer_id,
          ccard.account_number,
          "CREDIT",
          amt,
          "SUCCESS",
        ]
      );

      // record credit-specific transaction
      await conn.execute(
        `INSERT INTO transaction_credit (transaction_id, card_id, last4, credit_limit, outstanding_before, charged_amount) VALUES (?,?,?,?,?,?)`,
        [
          tres.insertId,
          ccard.card_id,
          String(card_number).slice(-4),
          ccard.credit_limit,
          outstandingBefore,
          amt,
        ]
      );

      await conn.commit();
      return res.json({ transaction_id: tres.insertId, status: "SUCCESS" });
    }

    if (String(payment_method).toUpperCase() === "UPI") {
      const { upi_handle, upi_pin } = req.body;
      if (!upi_handle || !upi_pin)
        return res.status(400).json({ error: "Missing UPI fields" });

      const [urows] = await conn.execute(
        "SELECT upi_id, upi_pin, balance, customer_id, account_number FROM upi WHERE upi_handle = ?",
        [upi_handle]
      );
      if (!urows.length)
        return res.status(404).json({ error: "UPI handle not found" });
      const upi = urows[0];

      if (String(upi.upi_pin) !== String(upi_pin)) {
        const [tres] = await conn.execute(
          `INSERT INTO transactions (merchant_id, customer_id, account_number, payment_method, amount, status) VALUES (?,?,?,?,?,?)`,
          [
            merchant.merchant_id,
            upi.customer_id,
            upi.account_number,
            "UPI",
            amt,
            "FAILED_INVALID_CREDENTIALS",
          ]
        );
        return res
          .status(400)
          .json({ error: "Invalid UPI PIN", transaction_id: tres.insertId });
      }
      if (Number(upi.balance) < amt) {
        const [tres] = await conn.execute(
          `INSERT INTO transactions (merchant_id, customer_id, account_number, payment_method, amount, status) VALUES (?,?,?,?,?,?)`,
          [
            merchant.merchant_id,
            upi.customer_id,
            upi.account_number,
            "UPI",
            amt,
            "FAILED_INSUFFICIENT_FUNDS",
          ]
        );
        return res.status(400).json({
          error: "Insufficient UPI balance",
          transaction_id: tres.insertId,
        });
      }

      await conn.beginTransaction();
      const beforeBal = Number(upi.balance);
      const newUpiBal = (beforeBal - amt).toFixed(2);
      await conn.execute("UPDATE upi SET balance = ? WHERE upi_id = ?", [
        newUpiBal,
        upi.upi_id,
      ]);

      const newMerchantBalance3 = (
        Number(merchant.account_balance || 0) + amt
      ).toFixed(2);
      await conn.execute(
        "UPDATE merchant SET account_balance = ? WHERE merchant_id = ?",
        [newMerchantBalance3, merchant.merchant_id]
      );

      const [tres] = await conn.execute(
        `INSERT INTO transactions (merchant_id, customer_id, account_number, payment_method, amount, status) VALUES (?,?,?,?,?,?)`,
        [
          merchant.merchant_id,
          upi.customer_id,
          upi.account_number,
          "UPI",
          amt,
          "SUCCESS",
        ]
      );

      await conn.execute(
        `INSERT INTO transaction_upi (transaction_id, upi_id, upi_handle, balance_before, charged_amount) VALUES (?,?,?,?,?)`,
        [tres.insertId, upi.upi_id, upi_handle, beforeBal, amt]
      );

      await conn.commit();
      return res.json({ transaction_id: tres.insertId, status: "SUCCESS" });
    }

    return res.status(400).json({ error: "Unsupported payment method" });
  } catch (err) {
    try {
      await conn.rollback();
    } catch (e) {}
    console.error(err);
    res.status(500).json({ error: "Internal server error" });
  } finally {
    conn.release();
  }
};
