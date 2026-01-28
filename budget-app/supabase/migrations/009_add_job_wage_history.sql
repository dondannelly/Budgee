-- Add end_date to jobs table
ALTER TABLE jobs
ADD COLUMN IF NOT EXISTS end_date DATE;

-- Add comment for documentation
COMMENT ON COLUMN jobs.end_date IS 'Date when the job ended (NULL if still active)';

-- Create job_wage_history table
CREATE TABLE IF NOT EXISTS job_wage_history (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  job_id UUID NOT NULL REFERENCES jobs(id) ON DELETE CASCADE,
  wage_amount DECIMAL(10, 2) NOT NULL CHECK (wage_amount > 0),
  effective_date DATE NOT NULL,
  end_date DATE, -- NULL means this is the current wage
  notes TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc', NOW()) NOT NULL,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc', NOW()) NOT NULL
);

-- Add trigger to update updated_at for job_wage_history table
CREATE TRIGGER update_job_wage_history_updated_at BEFORE UPDATE ON job_wage_history
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- Add indexes for faster queries
CREATE INDEX IF NOT EXISTS idx_job_wage_history_job_id ON job_wage_history(job_id);
CREATE INDEX IF NOT EXISTS idx_job_wage_history_effective_date ON job_wage_history(effective_date);

-- Add comments for documentation
COMMENT ON TABLE job_wage_history IS 'Historical wage/salary changes for jobs, tracking raises over time';
COMMENT ON COLUMN job_wage_history.effective_date IS 'Date when this wage amount became effective';
COMMENT ON COLUMN job_wage_history.end_date IS 'Date when this wage ended (NULL for current wage)';

-- Enable Row Level Security
ALTER TABLE job_wage_history ENABLE ROW LEVEL SECURITY;

-- RLS policies for job_wage_history
CREATE POLICY "Users can view their own job wage history"
  ON job_wage_history FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM jobs
      WHERE jobs.id = job_wage_history.job_id
      AND jobs.user_id = auth.uid()
    )
  );

CREATE POLICY "Users can insert their own job wage history"
  ON job_wage_history FOR INSERT
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM jobs
      WHERE jobs.id = job_wage_history.job_id
      AND jobs.user_id = auth.uid()
    )
  );

CREATE POLICY "Users can update their own job wage history"
  ON job_wage_history FOR UPDATE
  USING (
    EXISTS (
      SELECT 1 FROM jobs
      WHERE jobs.id = job_wage_history.job_id
      AND jobs.user_id = auth.uid()
    )
  );

CREATE POLICY "Users can delete their own job wage history"
  ON job_wage_history FOR DELETE
  USING (
    EXISTS (
      SELECT 1 FROM jobs
      WHERE jobs.id = job_wage_history.job_id
      AND jobs.user_id = auth.uid()
    )
  );

-- Also ensure jobs table has RLS enabled (if not already)
ALTER TABLE jobs ENABLE ROW LEVEL SECURITY;

-- RLS policies for jobs (if not already created)
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policies 
    WHERE tablename = 'jobs' 
    AND policyname = 'Users can view their own jobs'
  ) THEN
    CREATE POLICY "Users can view their own jobs"
      ON jobs FOR SELECT
      USING (auth.uid() = user_id);
  END IF;
END $$;

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policies 
    WHERE tablename = 'jobs' 
    AND policyname = 'Users can insert their own jobs'
  ) THEN
    CREATE POLICY "Users can insert their own jobs"
      ON jobs FOR INSERT
      WITH CHECK (auth.uid() = user_id);
  END IF;
END $$;

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policies 
    WHERE tablename = 'jobs' 
    AND policyname = 'Users can update their own jobs'
  ) THEN
    CREATE POLICY "Users can update their own jobs"
      ON jobs FOR UPDATE
      USING (auth.uid() = user_id);
  END IF;
END $$;

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policies 
    WHERE tablename = 'jobs' 
    AND policyname = 'Users can delete their own jobs'
  ) THEN
    CREATE POLICY "Users can delete their own jobs"
      ON jobs FOR DELETE
      USING (auth.uid() = user_id);
  END IF;
END $$;



