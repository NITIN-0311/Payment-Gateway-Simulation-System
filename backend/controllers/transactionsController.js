const db = require("../db");

// GET /api/transactions?method=DEBIT&merchant_uid=MRC1001
exports.listTransactions = async (req, res) => {
  try {
    const { method, merchant_uid } = req.query;
    let sql = `SELECT t.transaction_id, t.merchant_id, m.merchant_uid, m.merchant_name, t.customer_id, t.account_number, t.payment_method, t.amount, t.status, t.timestamp
               FROM transactions t
               LEFT JOIN merchant m ON t.merchant_id = m.merchant_id`;
    const params = [];
    const where = [];
    if (method) {
      where.push("t.payment_method = ?");
      params.push(method.toUpperCase());
    }
    if (merchant_uid) {
      where.push("m.merchant_uid = ?");
      params.push(merchant_uid);
    }
    if (where.length) sql += " WHERE " + where.join(" AND ");
    sql += " ORDER BY t.timestamp DESC LIMIT 100";

    const [rows] = await db.query(sql, params);
    res.json(rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Internal server error" });
  }
};
