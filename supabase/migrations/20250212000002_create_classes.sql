-- Create CLASSES table if not exists
-- Table name is CLASSES (uppercase)
CREATE TABLE IF NOT EXISTS "CLASSES" (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  class_type TEXT,
  start_time TIMESTAMPTZ NOT NULL,
  end_time TIMESTAMPTZ NOT NULL,
  instructor TEXT,
  room TEXT,
  price NUMERIC(10,2) DEFAULT 0,
  cost NUMERIC(10,2) DEFAULT 0,
  created_at TIMESTAMPTZ DEFAULT now()
);

-- Enable RLS
ALTER TABLE "CLASSES" ENABLE ROW LEVEL SECURITY;

-- Allow authenticated users to read
CREATE POLICY "Authenticated users can read CLASSES"
  ON "CLASSES" FOR SELECT
  TO authenticated
  USING (true);
