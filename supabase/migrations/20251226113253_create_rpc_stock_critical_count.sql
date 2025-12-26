CREATE OR REPLACE FUNCTION get_low_stock_count_for_dashboard()
RETURNS INTEGER LANGUAGE plpgsql AS $$
BEGIN
  RETURN (
    SELECT COUNT(*) 
    FROM products 
    WHERE current_stock <= COALESCE(min_stock_level, 0) 
       OR current_stock = 0
  );
END;
$$;
