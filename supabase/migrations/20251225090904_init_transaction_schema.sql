-- Sales/Transactions table
CREATE TABLE sales (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  sale_number VARCHAR(100) UNIQUE NOT NULL, -- e.g., "INV-2024-0001"
  customer_name VARCHAR(255), -- Optional: store name if provided
  subtotal DECIMAL(12, 2) NOT NULL DEFAULT 0,
  tax DECIMAL(12, 2) NOT NULL DEFAULT 0,
  discount DECIMAL(12, 2) NOT NULL DEFAULT 0,
  total DECIMAL(12, 2) NOT NULL DEFAULT 0,
  payment_method VARCHAR(50), -- 'cash', 'card', 'transfer', etc.
  payment_received DECIMAL(12, 2) DEFAULT 0,
  change_amount DECIMAL(12, 2) DEFAULT 0,
  status VARCHAR(50) DEFAULT 'completed', -- 'completed', 'void', 'refunded'
  notes TEXT,
  cashier_id UUID REFERENCES auth.users(id),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Sale items table (transaction details)
CREATE TABLE sale_items (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  sale_id UUID NOT NULL REFERENCES sales(id) ON DELETE CASCADE,
  product_id UUID NOT NULL REFERENCES products(id) ON DELETE RESTRICT,
  product_name VARCHAR(255) NOT NULL, -- Store at time of sale
  sku VARCHAR(100), -- Store at time of sale
  quantity INTEGER NOT NULL,
  unit_price DECIMAL(12, 2) NOT NULL, -- Price at time of sale
  discount DECIMAL(12, 2) DEFAULT 0,
  subtotal DECIMAL(12, 2) NOT NULL, -- (quantity * unit_price) - discount
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Indexes
CREATE INDEX idx_sales_sale_number ON sales(sale_number);
CREATE INDEX idx_sales_cashier ON sales(cashier_id);
CREATE INDEX idx_sales_created_at ON sales(created_at DESC);
CREATE INDEX idx_sale_items_sale ON sale_items(sale_id);
CREATE INDEX idx_sale_items_product ON sale_items(product_id);

-- Trigger for updated_at on sales
CREATE TRIGGER update_sales_updated_at
  BEFORE UPDATE ON sales
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

-- Function to process sale transaction (stock reduction + history)
CREATE OR REPLACE FUNCTION process_sale_transaction()
RETURNS TRIGGER AS $$
DECLARE
  old_stock INTEGER;
  new_stock INTEGER;
BEGIN
  -- Get current stock
  SELECT current_stock INTO old_stock
  FROM products
  WHERE id = NEW.product_id;

  -- Check if enough stock available
  IF old_stock < NEW.quantity THEN
    RAISE EXCEPTION 'Insufficient stock for product %. Available: %, Required: %', 
      NEW.product_name, old_stock, NEW.quantity;
  END IF;

  -- Calculate new stock
  new_stock := old_stock - NEW.quantity;

  -- Update product stock
  UPDATE products
  SET current_stock = new_stock
  WHERE id = NEW.product_id;

  -- Create stock history record
  INSERT INTO stock_history (
    product_id,
    adjustment_id,
    change_type,
    quantity_change,
    quantity_before,
    quantity_after,
    reference_no,
    notes,
    created_by
  ) VALUES (
    NEW.product_id,
    NULL,
    'sale',
    -NEW.quantity, -- Negative for stock decrease
    old_stock,
    new_stock,
    (SELECT sale_number FROM sales WHERE id = NEW.sale_id),
    'Sale transaction',
    (SELECT cashier_id FROM sales WHERE id = NEW.sale_id)
  );

  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Trigger to process sale and update stock
CREATE TRIGGER process_sale_transaction_trigger
  AFTER INSERT ON sale_items
  FOR EACH ROW
  EXECUTE FUNCTION process_sale_transaction();

-- RLS Policies
ALTER TABLE sales ENABLE ROW LEVEL SECURITY;
ALTER TABLE sale_items ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Allow read access for authenticated users" ON sales
  FOR SELECT TO authenticated USING (true);

CREATE POLICY "Allow all operations for authenticated users" ON sales
  FOR ALL TO authenticated USING (true) WITH CHECK (true);

CREATE POLICY "Allow read access for authenticated users" ON sale_items
  FOR SELECT TO authenticated USING (true);

CREATE POLICY "Allow all operations for authenticated users" ON sale_items
  FOR ALL TO authenticated USING (true) WITH CHECK (true);
