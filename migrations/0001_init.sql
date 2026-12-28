-- Initial D1 schema for Vijana Empowerment Initiative CBO
-- Private data only (student enrolments and verified Paystack donations).

CREATE TABLE IF NOT EXISTS enrollments (
  id TEXT PRIMARY KEY,
  full_name TEXT NOT NULL,
  phone TEXT NOT NULL,
  age INTEGER NOT NULL,
  program TEXT NOT NULL,
  primary_interest TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'NEW',
  notes TEXT,
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE INDEX IF NOT EXISTS idx_enrollments_created_at ON enrollments (created_at DESC);
CREATE INDEX IF NOT EXISTS idx_enrollments_program ON enrollments (program);
CREATE INDEX IF NOT EXISTS idx_enrollments_status ON enrollments (status);

CREATE TABLE IF NOT EXISTS donations (
  id TEXT PRIMARY KEY,
  reference TEXT NOT NULL UNIQUE,
  paystack_id TEXT,
  amount_subunit INTEGER NOT NULL,
  amount_major REAL NOT NULL,
  currency TEXT NOT NULL,
  selected_currency TEXT,
  selected_amount REAL,
  channel TEXT,
  donor_name TEXT,
  donor_email TEXT NOT NULL,
  designation TEXT,
  status TEXT NOT NULL DEFAULT 'success',
  paid_at TEXT,
  raw_metadata TEXT,
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE INDEX IF NOT EXISTS idx_donations_created_at ON donations (created_at DESC);
CREATE INDEX IF NOT EXISTS idx_donations_reference ON donations (reference);
