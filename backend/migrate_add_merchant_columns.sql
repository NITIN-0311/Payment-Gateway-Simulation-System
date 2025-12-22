-- Migration: add contact_person and account_balance to merchant table if missing
ALTER TABLE merchant
  ADD COLUMN IF NOT EXISTS contact_person VARCHAR(100),
  ADD COLUMN IF NOT EXISTS account_balance DECIMAL(12,2) DEFAULT 0.00;

-- You can run this file with:
-- mysql -u <user> -p < migrate_add_merchant_columns.sql
