-- Add is_one_time flag to income_entries and expense_entries tables

-- Add is_one_time to income_entries
ALTER TABLE income_entries
ADD COLUMN IF NOT EXISTS is_one_time BOOLEAN NOT NULL DEFAULT false;

-- Add is_one_time to expense_entries
ALTER TABLE expense_entries
ADD COLUMN IF NOT EXISTS is_one_time BOOLEAN NOT NULL DEFAULT false;

-- Add comment for documentation
COMMENT ON COLUMN income_entries.is_one_time IS 'Indicates if this is a one-time income entry (true) or recurring (false)';
COMMENT ON COLUMN expense_entries.is_one_time IS 'Indicates if this is a one-time expense entry (true) or recurring (false)';

