const express = require("express");
const router = express.Router();

const merchant = require("./controllers/merchantController");
const customer = require("./controllers/customerController");
const payment = require("./controllers/paymentController");
const transactions = require("./controllers/transactionsController");

// Merchant routes
router.post("/merchant", merchant.createMerchant);
router.get("/merchants", merchant.listMerchants);

// Customer routes
router.post("/customer", customer.createCustomer);

// Payment / flow
router.post("/pay/initiate", payment.initiatePay);
router.post("/pay/process", payment.processPayment);

// Transactions
router.get("/transactions", transactions.listTransactions);

module.exports = router;
