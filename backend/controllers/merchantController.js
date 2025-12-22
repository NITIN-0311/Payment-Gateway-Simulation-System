const db = require("../db");

function generateMerchantUid() {
  return "M" + Date.now().toString(36) + Math.floor(Math.random() * 1000);
}

exports.createMerchant = async (req, res) => {
  try {
    const validators = require("../helpers/validators");
    const errs = validators.validateMerchantPayload(req.body);
    if (errs.length) return res.status(400).json({ error: errs.join("; ") });

    const merchant_uid = generateMerchantUid();
    const {
      merchant_name,
      email,
      phone,
      business_name,
      gst_number,
      account_number,
      bank_name,
      ifsc_code,
      address,
    } = req.body;

    const sql = `INSERT INTO merchant (merchant_uid, merchant_name, email, phone, business_name, gst_number, account_number, bank_name, ifsc_code, address)
                 VALUES (?,?,?,?,?,?,?,?,?,?)`;
    const [result] = await db.execute(sql, [
      merchant_uid,
      merchant_name,
      email,
      phone,
      business_name,
      gst_number,
      account_number,
      bank_name,
      ifsc_code,
      address,
    ]);

    return res.json({ merchant_id: result.insertId, merchant_uid });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: "Internal server error" });
  }
};

exports.listMerchants = async (req, res) => {
  try {
    try {
      const [rows] = await db.query(
        "SELECT merchant_id, merchant_uid, merchant_name, business_name, email, phone, account_number, bank_name, account_balance FROM merchant ORDER BY merchant_id DESC"
      );
      res.json(rows);
    } catch (e) {
      // If account_balance is not present, return rows without it and add a default balance field
      if (e && e.code === "ER_BAD_FIELD_ERROR") {
        const [rows] = await db.query(
          "SELECT merchant_id, merchant_uid, merchant_name, business_name, email, phone, account_number, bank_name FROM merchant ORDER BY merchant_id DESC"
        );
        // add account_balance default
        const fixed = rows.map((r) => ({ ...r, account_balance: 0.0 }));
        res.json(fixed);
      } else {
        throw e;
      }
    }
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Internal server error" });
  }
};
