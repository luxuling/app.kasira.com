-- Create settings table for configurable tax rate
CREATE TABLE IF NOT EXISTS app_settings (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  key VARCHAR(100) UNIQUE NOT NULL,
  value TEXT NOT NULL,
  description TEXT,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);
-- Insert default tax rate setting (0%)
INSERT INTO app_settings (key, value, description) VALUES
('tax_rate', '0', 'Tax rate as decimal (e.g., 0.11 for 11%, 0 for 0%)')
ON CONFLICT (key) DO NOTHING;
-- Index for faster lookups
CREATE INDEX idx_app_settings_key ON app_settings(key);
-- RLS policies
ALTER TABLE app_settings ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Allow read access for authenticated users" 
  ON app_settings FOR SELECT TO authenticated USING (true);
CREATE POLICY "Allow update for authenticated users" 
  ON app_settings FOR UPDATE TO authenticated USING (true) WITH CHECK (true);

-- Add tax_rate column to preserve rate at time of sale
ALTER TABLE sales 
ADD COLUMN IF NOT EXISTS tax_rate DECIMAL(5, 4) NOT NULL DEFAULT 0.11;
-- Create index for faster queries
CREATE INDEX IF NOT EXISTS idx_sales_tax_rate ON sales(tax_rate);
-- Update existing records with their tax rate (11% = 0.11)
UPDATE sales 
SET tax_rate = 0.11 
WHERE tax_rate IS NULL OR tax_rate = 0;
