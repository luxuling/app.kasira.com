-- Expense Categories Table
CREATE TABLE expense_categories (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name VARCHAR(255) NOT NULL UNIQUE,
  description TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);
-- Expenses Table
CREATE TABLE expenses (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  code VARCHAR(100) UNIQUE NOT NULL,
  amount DECIMAL(12, 2) NOT NULL,
  category_id UUID REFERENCES expense_categories(id) ON DELETE RESTRICT,
  notes TEXT,
  expense_date DATE NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);
-- Indexes
CREATE INDEX idx_expense_categories_name ON expense_categories(name);
CREATE INDEX idx_expenses_code ON expenses(code);
CREATE INDEX idx_expenses_category ON expenses(category_id);
CREATE INDEX idx_expenses_date ON expenses(expense_date DESC);
CREATE INDEX idx_expenses_created_at ON expenses(created_at DESC);
-- Sequence for expense code generation
CREATE SEQUENCE IF NOT EXISTS expense_seq START 1;
-- Function to generate expense code
CREATE OR REPLACE FUNCTION generate_expense_code()
RETURNS TRIGGER AS $$
BEGIN
  NEW.code := 'EX-' || TO_CHAR(NOW(), 'YYYY') || '-' || 
             LPAD(EXTRACT(MONTH FROM NOW())::TEXT, 2, '0') || '-' || 
             LPAD(NEXTVAL('expense_seq')::TEXT, 4, '0');
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;
-- Trigger for code generation
CREATE TRIGGER generate_expense_code_trigger
  BEFORE INSERT ON expenses
  FOR EACH ROW
  EXECUTE FUNCTION generate_expense_code();
-- Triggers for updated_at
CREATE TRIGGER update_expense_categories_updated_at
  BEFORE UPDATE ON expense_categories
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_expenses_updated_at
  BEFORE UPDATE ON expenses
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();
-- RLS Policies
ALTER TABLE expense_categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE expenses ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Allow read access for authenticated users" ON expense_categories
  FOR SELECT TO authenticated USING (true);
CREATE POLICY "Allow all operations for authenticated users" ON expense_categories
  FOR ALL TO authenticated USING (true) WITH CHECK (true);
CREATE POLICY "Allow read access for authenticated users" ON expenses
  FOR SELECT TO authenticated USING (true);
CREATE POLICY "Allow all operations for authenticated users" ON expenses
  FOR ALL TO authenticated USING (true) WITH CHECK (true);
