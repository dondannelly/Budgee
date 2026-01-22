-- Extend jobs table with payment schedule fields
ALTER TABLE jobs
ADD COLUMN IF NOT EXISTS wage_amount DECIMAL(10, 2),
ADD COLUMN IF NOT EXISTS payment_schedule TEXT CHECK (payment_schedule IN ('weekly', 'biweekly', 'monthly')),
ADD COLUMN IF NOT EXISTS pay_day INTEGER, -- Day of week (0-6) for weekly/biweekly, day of month (1-31) for monthly
ADD COLUMN IF NOT EXISTS starting_date DATE; -- When to start tracking this job's income

-- Add comments for documentation
COMMENT ON COLUMN jobs.wage_amount IS 'Wage or salary amount per payment period';
COMMENT ON COLUMN jobs.payment_schedule IS 'Payment frequency: weekly, biweekly, or monthly';
COMMENT ON COLUMN jobs.pay_day IS 'Day of week (0-6) for weekly/biweekly, or day of month (1-31) for monthly';
COMMENT ON COLUMN jobs.starting_date IS 'Date to start automatically generating income entries for this job';

