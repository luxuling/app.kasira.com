-- Enable cascading delete for products and all related data
-- Create stored procedure to handle product deletion with cascade
CREATE OR REPLACE FUNCTION delete_product_cascade(product_id UUID)
RETURNS VOID AS $$
BEGIN
  -- Delete in order to avoid constraint violations
  
  -- 1. Delete sale_items (will trigger cascade to sales, then cash_in)
  DELETE FROM sale_items WHERE product_id = product_id;
  
  -- 2. Delete stock_adjustments (will trigger cascade to cash_out)
  DELETE FROM stock_adjustments WHERE product_id = product_id;
  
  -- 3. Delete stock_history
  DELETE FROM stock_history WHERE product_id = product_id;
  
  -- 4. Finally delete the product
  DELETE FROM products WHERE id = product_id;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;
-- Grant execute permission to authenticated users
GRANT EXECUTE ON FUNCTION delete_product_cascade(UUID) TO authenticated;
