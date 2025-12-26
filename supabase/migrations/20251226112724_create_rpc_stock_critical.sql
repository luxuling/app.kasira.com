CREATE OR REPLACE FUNCTION get_low_stock_products_for_dashboard()
RETURNS TABLE (
  id UUID,
  name character varying(255),
  sku character varying(255),
  current_stock INTEGER,
  min_stock_level INTEGER,
  supplier_id UUID,
  supplier_name character varying(255)
) LANGUAGE plpgsql AS $$
BEGIN
  RETURN QUERY
  SELECT 
    p.id,
    p.name,
    p.sku,
    p.current_stock,
    p.min_stock_level,
    p.supplier_id,
    s.name as supplier_name
  FROM products p
  LEFT JOIN suppliers s ON p.supplier_id = s.id
  WHERE p.current_stock <= COALESCE(p.min_stock_level, 0) 
     OR p.current_stock = 0
  ORDER BY 
    p.current_stock ASC,  -- Lowest stock first (most critical)
    (p.current_stock - COALESCE(p.min_stock_level, 0)) ASC,  -- How far below minimum
    p.name ASC  -- Tie-breaker
  LIMIT 5;
END;
$$;
