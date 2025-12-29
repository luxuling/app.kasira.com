-- Drop the old function and recreate with fixed naming
DROP FUNCTION IF EXISTS delete_product_cascade(UUID);
CREATE OR REPLACE FUNCTION delete_product_cascade(p_product_id UUID)
RETURNS VOID AS $$
BEGIN
  -- Delete in order to avoid constraint violations
  
  -- 1. Delete sale_items (will trigger cascade to sales, then cash_in)
  DELETE FROM sale_items WHERE product_id = p_product_id;
  
  -- 2. Delete stock_adjustments (will trigger cascade to cash_out)
  DELETE FROM stock_adjustments WHERE product_id = p_product_id;
  
  -- 3. Delete stock_history
  DELETE FROM stock_history WHERE product_id = p_product_id;
  
  -- 4. Finally delete the product
  DELETE FROM products WHERE id = p_product_id;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;
-- Grant execute permission to authenticated users
GRANT EXECUTE ON FUNCTION delete_product_cascade(UUID) TO authenticated;
