const db = require("../db");

// Expects customer fields + debit card details in body
exports.createCustomer = async (req, res) => {
  const conn = await db.getConnection();
  try {
    const validators = require("../helpers/validators");
    const errs = validators.validateCustomerPayload(req.body);
    if (errs.length) return res.status(400).json({ error: errs.join("; ") });

    await conn.beginTransaction();

    const {
      customer_name,
      email,
      phone,
      account_number,
      bank_name,
      ifsc_code,
      address,
    } = req.body;
    const [resCust] = await conn.execute(
      `INSERT INTO customer (customer_name,email,phone,account_number,bank_name,ifsc_code,address) VALUES (?,?,?,?,?,?,?)`,
      [
        customer_name,
        email,
        phone,
        account_number,
        bank_name,
        ifsc_code,
        address,
      ]
    );

    const customer_id = resCust.insertId;
    const {
      card_number,
      expiry_month,
      expiry_year,
      cvv,
      card_holder_name,
      balance,
      account_number: card_account_number,
    } = req.body;
    // debit_card schema now includes account_number (customer's account number)
    await conn.execute(
      `INSERT INTO debit_card (customer_id, account_number, card_number, expiry_month, expiry_year, cvv, card_holder_name, balance) VALUES (?,?,?,?,?,?,?,?)`,
      [
        customer_id,
        card_account_number || account_number,
        card_number,
        expiry_month,
        expiry_year,
        cvv,
        card_holder_name,
        balance,
      ]
    );

    await conn.commit();
    res.json({ customer_id });
  } catch (err) {
    await conn.rollback();
    console.error(err);
    res.status(500).json({ error: "Internal server error" });
  } finally {
    conn.release();
  }
};
