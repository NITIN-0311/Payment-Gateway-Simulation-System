const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const IFSC_RE = /^[A-Z]{4}0[0-9A-Z]{6}$/; // basic IFSC pattern

exports.isNonEmpty = (v) => typeof v === "string" && v.trim().length > 0;
exports.isEmail = (v) => typeof v === "string" && EMAIL_RE.test(v);
exports.isPhone = (v) => typeof v === "string" && /^[0-9]{7,15}$/.test(v);
exports.isAccountNumber = (v) =>
  typeof v === "string" && /^[0-9A-Za-z\-]{6,32}$/.test(v);
exports.isIfsc = (v) => typeof v === "string" && IFSC_RE.test(v);
exports.isPositiveAmount = (v) => {
  const n = Number(v);
  return !isNaN(n) && n > 0;
};
exports.isCardNumber = (v) => typeof v === "string" && /^[0-9]{13,19}$/.test(v);
exports.isCvv = (v) => typeof v === "string" && /^[0-9]{3,4}$/.test(v);
exports.isExpiry = (m, y) => {
  const mm = Number(m),
    yy = Number(y);
  if (!mm || !yy) return false;
  if (mm < 1 || mm > 12) return false;
  // expiry year accept 4-digit or 2-digit; convert two-digit to 2000+
  const fullYear = yy < 100 ? 2000 + yy : yy;
  const now = new Date();
  const exp = new Date(fullYear, mm - 1 + 1, 1); // month after expiry
  return exp > now;
};
exports.isUpiHandle = (v) =>
  typeof v === "string" && /^[^\s@]+@[^\s@]+$/.test(v);
exports.isUpiPin = (v) => typeof v === "string" && /^[0-9]{4,6}$/.test(v);

exports.validateMerchantPayload = (body) => {
  const errs = [];
  if (!exports.isNonEmpty(body.merchant_name))
    errs.push("merchant_name required");
  if (!exports.isEmail(body.email)) errs.push("valid email required");
  if (!exports.isPhone(body.phone)) errs.push("valid phone required");
  if (!exports.isNonEmpty(body.business_name))
    errs.push("business_name required");
  if (!exports.isNonEmpty(body.gst_number)) errs.push("gst_number required");
  if (!exports.isAccountNumber(body.account_number))
    errs.push("valid account_number required");
  if (!exports.isNonEmpty(body.bank_name)) errs.push("bank_name required");
  if (!exports.isIfsc(body.ifsc_code))
    errs.push("valid ifsc_code required (e.g. SBIN0001234)");
  if (!exports.isNonEmpty(body.address)) errs.push("address required");
  return errs;
};

exports.validateCustomerPayload = (body) => {
  const errs = [];
  if (!exports.isNonEmpty(body.customer_name))
    errs.push("customer_name required");
  if (!exports.isEmail(body.email)) errs.push("valid email required");
  if (!exports.isPhone(body.phone)) errs.push("valid phone required");
  if (!exports.isAccountNumber(body.account_number))
    errs.push("valid account_number required");
  if (!exports.isNonEmpty(body.bank_name)) errs.push("bank_name required");
  if (!exports.isIfsc(body.ifsc_code)) errs.push("valid ifsc_code required");
  if (!exports.isNonEmpty(body.address)) errs.push("address required");

  // card details
  if (!exports.isCardNumber(body.card_number))
    errs.push("valid card_number required");
  if (!exports.isExpiry(body.expiry_month, body.expiry_year))
    errs.push("valid expiry required");
  if (!exports.isCvv(body.cvv)) errs.push("valid cvv required");
  if (!exports.isNonEmpty(body.card_holder_name))
    errs.push("card_holder_name required");
  if (!exports.isPositiveAmount(body.balance))
    errs.push("balance must be positive");

  return errs;
};

exports.validatePaymentPayload = (body) => {
  const errs = [];
  if (!exports.isNonEmpty(body.merchant_uid))
    errs.push("merchant_uid required");
  if (!exports.isPositiveAmount(body.amount))
    errs.push("amount must be positive");
  const pm = (body.payment_method || "DEBIT").toUpperCase();
  if (pm === "DEBIT" || pm === "CREDIT") {
    if (!exports.isCardNumber(body.card_number))
      errs.push("valid card_number required");
    if (!exports.isExpiry(body.expiry_month, body.expiry_year))
      errs.push("valid expiry required");
    if (!exports.isCvv(body.cvv)) errs.push("valid cvv required");
  } else if (pm === "UPI") {
    if (!exports.isUpiHandle(body.upi_handle))
      errs.push("valid upi_handle required");
    if (!exports.isUpiPin(body.upi_pin)) errs.push("valid upi_pin required");
  } else {
    errs.push("unsupported payment_method");
  }
  return errs;
};
