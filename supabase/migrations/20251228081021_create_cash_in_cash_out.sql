-- Cash In Table (auto-created from sales)
CREATE TABLE cash_in (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  code VARCHAR(100) UNIQUE NOT NULL,
  sale_id UUID NOT NULL REFERENCES sales(id) ON DELETE CASCADE,
  amount DECIMAL(12, 2) NOT NULL,
  description TEXT,
  gross_profit DECIMAL(12, 2) NOT NULL,
  net_profit DECIMAL(12, 2) NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);
-- Cash Out Table (auto-created from stock adjustments)
CREATE TABLE cash_out (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  code VARCHAR(100) UNIQUE NOT NULL,
  stock_adjustment_id UUID NOT NULL REFERENCES stock_adjustments(id) ON DELETE CASCADE,
  amount DECIMAL(12, 2) NOT NULL,
  description TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);
-- Indexes
CREATE INDEX idx_cash_in_code ON cash_in(code);
CREATE INDEX idx_cash_in_sale ON cash_in(sale_id);
CREATE INDEX idx_cash_in_created_at ON cash_in(created_at DESC);
CREATE INDEX idx_cash_out_code ON cash_out(code);
CREATE INDEX idx_cash_out_adjustment ON cash_out(stock_adjustment_id);
CREATE INDEX idx_cash_out_created_at ON cash_out(created_at DESC);
-- Sequences for code generation
CREATE SEQUENCE IF NOT EXISTS cash_in_seq START 1;
CREATE SEQUENCE IF NOT EXISTS cash_out_seq START 1;


-- Trigger to create cash in record when sale is completed
CREATE OR REPLACE FUNCTION create_cash_in_from_sale()
RETURNS TRIGGER AS $$
DECLARE
  v_total_items INTEGER;
  v_current_items INTEGER;
  v_gross_profit DECIMAL(12, 2);
  v_net_profit DECIMAL(12, 2);
  v_sale_number VARCHAR(100);
  v_sale_status VARCHAR(50);
  v_cash_in_exists INTEGER;
  v_cash_in_code VARCHAR(100);
BEGIN
  -- Check if cash in already exists for this sale (avoid duplicates)
  SELECT COUNT(*) INTO v_cash_in_exists
  FROM cash_in
  WHERE sale_id = NEW.sale_id;

  IF v_cash_in_exists > 0 THEN
    RETURN NEW;
  END IF;

  -- Get sale status
  SELECT status INTO v_sale_status
  FROM sales
  WHERE id = NEW.sale_id;

  -- Only create cash in if sale is completed
  IF v_sale_status = 'completed' THEN
    -- Count total items for this sale
    SELECT COUNT(*) INTO v_total_items
    FROM sale_items
    WHERE sale_id = NEW.sale_id;

    -- Count current items (including this new one)
    SELECT COUNT(*) INTO v_current_items
    FROM sale_items
    WHERE sale_id = NEW.sale_id;

    -- Only create cash_in when ALL items are inserted
    IF v_current_items = v_total_items THEN
      -- Calculate gross profit (same as cash in amount)
      SELECT total INTO v_gross_profit
      FROM sales
      WHERE id = NEW.sale_id;

      -- Calculate net profit (sum of each item's profit)
      -- Item profit = (unit_price * quantity - discount) - (buy_price * quantity)
      SELECT COALESCE(SUM((si.unit_price * si.quantity - si.discount) - (p.buy_price * si.quantity)), 0)
      INTO v_net_profit
      FROM sale_items si
      JOIN products p ON si.product_id = p.id
      WHERE si.sale_id = NEW.sale_id;

      -- Generate cash in code
      SELECT 'CI-' || TO_CHAR(NOW(), 'YYYY') || '-' || LPAD(EXTRACT(MONTH FROM NOW())::TEXT, 2, '0') || '-' || LPAD(NEXTVAL('cash_in_seq')::TEXT, 4, '0')
      INTO v_cash_in_code;

      -- Get sale number for description
      SELECT sale_number INTO v_sale_number FROM sales WHERE id = NEW.sale_id;

      -- Create cash in record
      INSERT INTO cash_in (
        sale_id,
        code,
        amount,
        description,
        gross_profit,
        net_profit
      ) VALUES (
        NEW.sale_id,
        v_cash_in_code,
        v_gross_profit,
        'Sale #' || v_sale_number,
        v_gross_profit,
        v_net_profit
      );
    END IF;
  END IF;

  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Trigger for auto-creation (AFTER INSERT on sale_items)
CREATE TRIGGER create_cash_in_from_sale_trigger
  AFTER INSERT ON sale_items
  FOR EACH ROW
  EXECUTE FUNCTION create_cash_in_from_sale();

-- Trigger to create cash out record when stock adjustment is created
CREATE OR REPLACE FUNCTION create_cash_out_from_adjustment()
RETURNS TRIGGER AS $$
DECLARE
  v_product_name VARCHAR(255);
  v_total_amount DECIMAL(12, 2);
  v_cash_out_code VARCHAR(100);
BEGIN
  -- Only create cash out for adjustment type 'in'
  IF NEW.adjustment_type = 'in' THEN
    -- Generate cash out code
    SELECT 'CO-' || TO_CHAR(NOW(), 'YYYY') || '-' || LPAD(EXTRACT(MONTH FROM NOW())::TEXT, 2, '0') || '-' || LPAD(NEXTVAL('cash_out_seq')::TEXT, 4, '0')
    INTO v_cash_out_code;

    -- Get product name and calculate total amount
    SELECT name, buy_price INTO v_product_name, v_total_amount
    FROM products
    WHERE id = NEW.product_id;

    -- Calculate total amount (quantity * buy_price)
    v_total_amount := v_total_amount * NEW.quantity;

    -- Create cash out record
    INSERT INTO cash_out (
      stock_adjustment_id,
      code,
      amount,
      description
    ) VALUES (
      NEW.id,
      v_cash_out_code,
      v_total_amount,
      'Restock: ' || v_product_name
    );
  END IF;

  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER create_cash_out_from_adjustment_trigger
  AFTER INSERT ON stock_adjustments
  FOR EACH ROW
  EXECUTE FUNCTION create_cash_out_from_adjustment();
-- Triggers for updated_at
CREATE TRIGGER update_cash_in_updated_at
  BEFORE UPDATE ON cash_in
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_cash_out_updated_at
  BEFORE UPDATE ON cash_out
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();
-- RLS Policies
ALTER TABLE cash_in ENABLE ROW LEVEL SECURITY;
ALTER TABLE cash_out ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Allow read access for authenticated users" ON cash_in
  FOR SELECT TO authenticated USING (true);
CREATE POLICY "Allow all operations for authenticated users" ON cash_in
  FOR ALL TO authenticated USING (true) WITH CHECK (true);
CREATE POLICY "Allow read access for authenticated users" ON cash_out
  FOR SELECT TO authenticated USING (true);
CREATE POLICY "Allow all operations for authenticated users" ON cash_out
  FOR ALL TO authenticated USING (true) WITH CHECK (true);
