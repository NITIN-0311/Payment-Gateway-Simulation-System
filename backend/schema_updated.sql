-- Updated schema for Payment Gateway Simulation (cleaned, single definitions)
CREATE DATABASE IF NOT EXISTS payment_gateway;
USE payment_gateway;

CREATE TABLE IF NOT EXISTS merchant (
    merchant_id INT AUTO_INCREMENT PRIMARY KEY,
    merchant_uid VARCHAR(40) UNIQUE NOT NULL,
    merchant_name VARCHAR(100) NOT NULL,
    email VARCHAR(100) UNIQUE NOT NULL,
    phone VARCHAR(15) NOT NULL,
    business_name VARCHAR(150) NOT NULL,
    gst_number VARCHAR(20) DEFAULT '',
    account_number VARCHAR(30) UNIQUE NOT NULL,
    bank_name VARCHAR(100) NOT NULL,
    ifsc_code VARCHAR(20) NOT NULL,
    address TEXT,
    account_balance DECIMAL(12,2) DEFAULT 0.00,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS customer (
    customer_id INT AUTO_INCREMENT PRIMARY KEY,
    customer_name VARCHAR(100) NOT NULL,
    email VARCHAR(100) UNIQUE NOT NULL,
    phone VARCHAR(15) NOT NULL,
    account_number VARCHAR(30) UNIQUE NOT NULL,
    bank_name VARCHAR(100) NOT NULL,
    ifsc_code VARCHAR(20) NOT NULL,
    address TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS debit_card (
    card_id INT AUTO_INCREMENT PRIMARY KEY,
    customer_id INT NOT NULL,
    account_number VARCHAR(30) NOT NULL,
    card_number VARCHAR(16) UNIQUE NOT NULL,
    expiry_month INT NOT NULL,
    expiry_year INT NOT NULL,
    cvv VARCHAR(4) NOT NULL,
    card_holder_name VARCHAR(100) NOT NULL,
    balance DECIMAL(12,2) DEFAULT 0.00,
    FOREIGN KEY (customer_id) REFERENCES customer(customer_id)
      ON DELETE CASCADE ON UPDATE CASCADE,
    FOREIGN KEY (account_number) REFERENCES customer(account_number)
      ON DELETE CASCADE ON UPDATE CASCADE
);

CREATE TABLE IF NOT EXISTS credit_card (
    card_id INT AUTO_INCREMENT PRIMARY KEY,
    customer_id INT NOT NULL,
    account_number VARCHAR(30) NOT NULL,
    card_number VARCHAR(16) UNIQUE NOT NULL,
    credit_limit DECIMAL(12,2) NOT NULL,
    outstanding DECIMAL(12,2) DEFAULT 0.00,
    expiry_month INT NOT NULL,
    expiry_year INT NOT NULL,
    cvv VARCHAR(4) NOT NULL,
    card_holder_name VARCHAR(100) NOT NULL,
    FOREIGN KEY (customer_id) REFERENCES customer(customer_id)
      ON DELETE CASCADE ON UPDATE CASCADE,
    FOREIGN KEY (account_number) REFERENCES customer(account_number)
      ON DELETE CASCADE ON UPDATE CASCADE
);

CREATE TABLE IF NOT EXISTS upi (
    upi_id INT AUTO_INCREMENT PRIMARY KEY,
    customer_id INT NOT NULL,
    account_number VARCHAR(30) NOT NULL,
    upi_handle VARCHAR(50) UNIQUE NOT NULL,
    upi_pin VARCHAR(6) NOT NULL,
    balance DECIMAL(12,2) DEFAULT 0.00,
    FOREIGN KEY (customer_id) REFERENCES customer(customer_id)
      ON DELETE CASCADE ON UPDATE CASCADE,
    FOREIGN KEY (account_number) REFERENCES customer(account_number)
      ON DELETE CASCADE ON UPDATE CASCADE
);

CREATE TABLE IF NOT EXISTS transactions (
    transaction_id INT AUTO_INCREMENT PRIMARY KEY,
    merchant_id INT NOT NULL,
    customer_id INT NOT NULL,
    account_number VARCHAR(30) NOT NULL,
    payment_method VARCHAR(20) NOT NULL,
    amount DECIMAL(12,2) NOT NULL,
    status VARCHAR(20) DEFAULT 'PENDING',
    timestamp TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (merchant_id) REFERENCES merchant(merchant_id)
      ON DELETE CASCADE ON UPDATE CASCADE,
    FOREIGN KEY (customer_id) REFERENCES customer(customer_id)
      ON DELETE CASCADE ON UPDATE CASCADE,
    FOREIGN KEY (account_number) REFERENCES customer(account_number)
      ON DELETE CASCADE ON UPDATE CASCADE
);

CREATE TABLE IF NOT EXISTS transaction_credit (
    id INT AUTO_INCREMENT PRIMARY KEY,
    transaction_id INT NOT NULL,
    card_id INT NOT NULL,
    last4 VARCHAR(4) NOT NULL,
    credit_limit DECIMAL(12,2),
    outstanding_before DECIMAL(12,2),
    charged_amount DECIMAL(12,2) NOT NULL,
    FOREIGN KEY (transaction_id) REFERENCES transactions(transaction_id)
        ON DELETE CASCADE ON UPDATE CASCADE,
    FOREIGN KEY (card_id) REFERENCES credit_card(card_id)
        ON DELETE CASCADE ON UPDATE CASCADE
);

CREATE TABLE IF NOT EXISTS transaction_upi (
    id INT AUTO_INCREMENT PRIMARY KEY,
    transaction_id INT NOT NULL,
    upi_id INT NOT NULL,
    upi_handle VARCHAR(50) NOT NULL,
    balance_before DECIMAL(12,2),
    charged_amount DECIMAL(12,2) NOT NULL,
    FOREIGN KEY (transaction_id) REFERENCES transactions(transaction_id)
        ON DELETE CASCADE ON UPDATE CASCADE,
    FOREIGN KEY (upi_id) REFERENCES upi(upi_id)
        ON DELETE CASCADE ON UPDATE CASCADE
);

-- sample seed (only if not exists)
INSERT IGNORE INTO merchant (merchant_uid, merchant_name, email, phone, business_name, gst_number, account_number, bank_name, ifsc_code, address, account_balance)
VALUES ('MRC1001','TechMart Pvt Ltd','merchant1@techmart.com','9876543210','TechMart Electronics','29ABCDE1234F2Z5','111122223333','SBI','SBIN0001111','Bangalore, India',150000.00);

INSERT IGNORE INTO customer (customer_name, email, phone, account_number, bank_name, ifsc_code, address)
VALUES ('Ravi Kumar','ravi.kumar@example.com','9123456780','987700001111','HDFC','HDFC0009988','Chennai, India');

INSERT IGNORE INTO debit_card (customer_id, account_number, card_number, expiry_month, expiry_year, cvv, card_holder_name, balance)
VALUES (1,'987700001111','4444222233331111',12,2030,'123','Ravi Kumar',50000.00);

INSERT IGNORE INTO credit_card (customer_id, account_number, card_number, credit_limit, outstanding, expiry_month, expiry_year, cvv, card_holder_name)
VALUES (1,'987700001111','5555666677778888',200000.00,25000.00,11,2031,'456','Ravi Kumar');

INSERT IGNORE INTO upi (customer_id, account_number, upi_handle, upi_pin, balance)
VALUES (1,'987700001111','ravi@upi','432187',30000.00);
