drop extension if exists "pg_net";


  create table "public"."products" (
    "id" uuid not null default extensions.uuid_generate_v4(),
    "supplier_id" uuid not null,
    "name" character varying(255) not null,
    "sku" character varying(100),
    "description" text,
    "buy_price" numeric(12,2) not null default 0,
    "sell_price" numeric(12,2) not null default 0,
    "current_stock" integer not null default 0,
    "min_stock_level" integer default 0,
    "created_at" timestamp with time zone default now(),
    "updated_at" timestamp with time zone default now()
      );


alter table "public"."products" enable row level security;


  create table "public"."stock_adjustments" (
    "id" uuid not null default extensions.uuid_generate_v4(),
    "product_id" uuid not null,
    "adjustment_type" character varying(50) not null,
    "quantity" integer not null,
    "reason" text,
    "reference_no" character varying(100),
    "notes" text,
    "created_by" uuid,
    "created_at" timestamp with time zone default now()
      );


alter table "public"."stock_adjustments" enable row level security;


  create table "public"."stock_history" (
    "id" uuid not null default extensions.uuid_generate_v4(),
    "product_id" uuid not null,
    "adjustment_id" uuid,
    "change_type" character varying(50) not null,
    "quantity_change" integer not null,
    "quantity_before" integer not null,
    "quantity_after" integer not null,
    "reference_no" character varying(100),
    "notes" text,
    "created_by" uuid,
    "created_at" timestamp with time zone default now()
      );


alter table "public"."stock_history" enable row level security;


  create table "public"."suppliers" (
    "id" uuid not null default extensions.uuid_generate_v4(),
    "name" character varying(255) not null,
    "contact_person" character varying(255),
    "email" character varying(255),
    "phone" character varying(50),
    "address" text,
    "notes" text,
    "created_at" timestamp with time zone default now(),
    "updated_at" timestamp with time zone default now()
      );


alter table "public"."suppliers" enable row level security;

CREATE INDEX idx_products_sku ON public.products USING btree (sku);

CREATE INDEX idx_products_supplier ON public.products USING btree (supplier_id);

CREATE INDEX idx_stock_adjustments_created_at ON public.stock_adjustments USING btree (created_at DESC);

CREATE INDEX idx_stock_adjustments_product ON public.stock_adjustments USING btree (product_id);

CREATE INDEX idx_stock_history_created_at ON public.stock_history USING btree (created_at DESC);

CREATE INDEX idx_stock_history_product ON public.stock_history USING btree (product_id);

CREATE UNIQUE INDEX products_pkey ON public.products USING btree (id);

CREATE UNIQUE INDEX products_sku_key ON public.products USING btree (sku);

CREATE UNIQUE INDEX stock_adjustments_pkey ON public.stock_adjustments USING btree (id);

CREATE UNIQUE INDEX stock_history_pkey ON public.stock_history USING btree (id);

CREATE UNIQUE INDEX suppliers_pkey ON public.suppliers USING btree (id);

alter table "public"."products" add constraint "products_pkey" PRIMARY KEY using index "products_pkey";

alter table "public"."stock_adjustments" add constraint "stock_adjustments_pkey" PRIMARY KEY using index "stock_adjustments_pkey";

alter table "public"."stock_history" add constraint "stock_history_pkey" PRIMARY KEY using index "stock_history_pkey";

alter table "public"."suppliers" add constraint "suppliers_pkey" PRIMARY KEY using index "suppliers_pkey";

alter table "public"."products" add constraint "products_sku_key" UNIQUE using index "products_sku_key";

alter table "public"."products" add constraint "products_supplier_id_fkey" FOREIGN KEY (supplier_id) REFERENCES public.suppliers(id) ON DELETE RESTRICT not valid;

alter table "public"."products" validate constraint "products_supplier_id_fkey";

alter table "public"."stock_adjustments" add constraint "stock_adjustments_created_by_fkey" FOREIGN KEY (created_by) REFERENCES auth.users(id) not valid;

alter table "public"."stock_adjustments" validate constraint "stock_adjustments_created_by_fkey";

alter table "public"."stock_adjustments" add constraint "stock_adjustments_product_id_fkey" FOREIGN KEY (product_id) REFERENCES public.products(id) ON DELETE RESTRICT not valid;

alter table "public"."stock_adjustments" validate constraint "stock_adjustments_product_id_fkey";

alter table "public"."stock_history" add constraint "stock_history_adjustment_id_fkey" FOREIGN KEY (adjustment_id) REFERENCES public.stock_adjustments(id) ON DELETE SET NULL not valid;

alter table "public"."stock_history" validate constraint "stock_history_adjustment_id_fkey";

alter table "public"."stock_history" add constraint "stock_history_created_by_fkey" FOREIGN KEY (created_by) REFERENCES auth.users(id) not valid;

alter table "public"."stock_history" validate constraint "stock_history_created_by_fkey";

alter table "public"."stock_history" add constraint "stock_history_product_id_fkey" FOREIGN KEY (product_id) REFERENCES public.products(id) ON DELETE RESTRICT not valid;

alter table "public"."stock_history" validate constraint "stock_history_product_id_fkey";

set check_function_bodies = off;

CREATE OR REPLACE FUNCTION public.get_inventory_with_filters(search_param text DEFAULT NULL::text, stock_status_param text DEFAULT 'all'::text, supplier_id_param uuid DEFAULT NULL::uuid, order_by_param text DEFAULT 'name'::text, order_direction_param text DEFAULT 'asc'::text, limit_param integer DEFAULT 10, offset_param integer DEFAULT 0)
 RETURNS TABLE(id uuid, supplier_id uuid, name character varying, sku character varying, description text, buy_price numeric, sell_price numeric, current_stock integer, min_stock_level integer, created_at timestamp with time zone, updated_at timestamp with time zone, supplier_name character varying, supplier_contact_person character varying, supplier_email character varying, supplier_phone character varying, total_count bigint)
 LANGUAGE plpgsql
 SECURITY DEFINER
AS $function$
DECLARE
  total_records BIGINT;
BEGIN
  -- Get total count first
  SELECT COUNT(*) INTO total_records
  FROM products p
  WHERE 
    (search_param IS NULL OR search_param = '' OR 
     p.name ILIKE '%' || search_param || '%' OR 
     p.sku ILIKE '%' || search_param || '%')
    AND (supplier_id_param IS NULL OR p.supplier_id = supplier_id_param)
    AND (
      CASE 
        WHEN stock_status_param = 'out' THEN p.current_stock = 0
        WHEN stock_status_param = 'low' THEN p.current_stock < p.min_stock_level AND p.current_stock > 0
        WHEN stock_status_param = 'normal' THEN p.current_stock >= p.min_stock_level
        ELSE TRUE
      END
    );

  -- Return paginated results with supplier info
  RETURN QUERY
  SELECT 
    p.id,
    p.supplier_id,
    p.name,
    p.sku,
    p.description,
    p.buy_price,
    p.sell_price,
    p.current_stock,
    p.min_stock_level,
    p.created_at,
    p.updated_at,
    s.name AS supplier_name,
    s.contact_person AS supplier_contact_person,
    s.email AS supplier_email,
    s.phone AS supplier_phone,
    total_records AS total_count
  FROM products p
  LEFT JOIN suppliers s ON p.supplier_id = s.id
  WHERE 
    (search_param IS NULL OR search_param = '' OR 
     p.name ILIKE '%' || search_param || '%' OR 
     p.sku ILIKE '%' || search_param || '%')
    AND (supplier_id_param IS NULL OR p.supplier_id = supplier_id_param)
    AND (
      CASE 
        WHEN stock_status_param = 'out' THEN p.current_stock = 0
        WHEN stock_status_param = 'low' THEN p.current_stock < p.min_stock_level AND p.current_stock > 0
        WHEN stock_status_param = 'normal' THEN p.current_stock >= p.min_stock_level
        ELSE TRUE
      END
    )
  ORDER BY 
    CASE WHEN order_by_param = 'name' AND order_direction_param = 'asc' THEN p.name END ASC,
    CASE WHEN order_by_param = 'name' AND order_direction_param = 'desc' THEN p.name END DESC,
    CASE WHEN order_by_param = 'sku' AND order_direction_param = 'asc' THEN p.sku END ASC,
    CASE WHEN order_by_param = 'sku' AND order_direction_param = 'desc' THEN p.sku END DESC,
    CASE WHEN order_by_param = 'current_stock' AND order_direction_param = 'asc' THEN p.current_stock END ASC,
    CASE WHEN order_by_param = 'current_stock' AND order_direction_param = 'desc' THEN p.current_stock END DESC
  LIMIT limit_param
  OFFSET offset_param;
END;
$function$
;

CREATE OR REPLACE FUNCTION public.process_stock_adjustment()
 RETURNS trigger
 LANGUAGE plpgsql
AS $function$
DECLARE
  old_stock INTEGER;
  new_stock INTEGER;
BEGIN
  -- Get current stock
  SELECT current_stock INTO old_stock
  FROM products
  WHERE id = NEW.product_id;

  -- Calculate new stock based on adjustment type
  IF NEW.adjustment_type = 'in' THEN
    new_stock := old_stock + NEW.quantity;
  ELSIF NEW.adjustment_type = 'out' THEN
    new_stock := old_stock - NEW.quantity;
  ELSE -- 'adjustment' - direct set
    new_stock := NEW.quantity;
    NEW.quantity := new_stock - old_stock; -- Store the difference
  END IF;

  -- Update product stock
  UPDATE products
  SET current_stock = new_stock
  WHERE id = NEW.product_id;

  -- Create history record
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
    NEW.id,
    NEW.adjustment_type,
    NEW.quantity,
    old_stock,
    new_stock,
    NEW.reference_no,
    NEW.notes,
    NEW.created_by
  );

  RETURN NEW;
END;
$function$
;

CREATE OR REPLACE FUNCTION public.update_updated_at_column()
 RETURNS trigger
 LANGUAGE plpgsql
AS $function$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$function$
;

grant delete on table "public"."products" to "anon";

grant insert on table "public"."products" to "anon";

grant references on table "public"."products" to "anon";

grant select on table "public"."products" to "anon";

grant trigger on table "public"."products" to "anon";

grant truncate on table "public"."products" to "anon";

grant update on table "public"."products" to "anon";

grant delete on table "public"."products" to "authenticated";

grant insert on table "public"."products" to "authenticated";

grant references on table "public"."products" to "authenticated";

grant select on table "public"."products" to "authenticated";

grant trigger on table "public"."products" to "authenticated";

grant truncate on table "public"."products" to "authenticated";

grant update on table "public"."products" to "authenticated";

grant delete on table "public"."products" to "service_role";

grant insert on table "public"."products" to "service_role";

grant references on table "public"."products" to "service_role";

grant select on table "public"."products" to "service_role";

grant trigger on table "public"."products" to "service_role";

grant truncate on table "public"."products" to "service_role";

grant update on table "public"."products" to "service_role";

grant delete on table "public"."stock_adjustments" to "anon";

grant insert on table "public"."stock_adjustments" to "anon";

grant references on table "public"."stock_adjustments" to "anon";

grant select on table "public"."stock_adjustments" to "anon";

grant trigger on table "public"."stock_adjustments" to "anon";

grant truncate on table "public"."stock_adjustments" to "anon";

grant update on table "public"."stock_adjustments" to "anon";

grant delete on table "public"."stock_adjustments" to "authenticated";

grant insert on table "public"."stock_adjustments" to "authenticated";

grant references on table "public"."stock_adjustments" to "authenticated";

grant select on table "public"."stock_adjustments" to "authenticated";

grant trigger on table "public"."stock_adjustments" to "authenticated";

grant truncate on table "public"."stock_adjustments" to "authenticated";

grant update on table "public"."stock_adjustments" to "authenticated";

grant delete on table "public"."stock_adjustments" to "service_role";

grant insert on table "public"."stock_adjustments" to "service_role";

grant references on table "public"."stock_adjustments" to "service_role";

grant select on table "public"."stock_adjustments" to "service_role";

grant trigger on table "public"."stock_adjustments" to "service_role";

grant truncate on table "public"."stock_adjustments" to "service_role";

grant update on table "public"."stock_adjustments" to "service_role";

grant delete on table "public"."stock_history" to "anon";

grant insert on table "public"."stock_history" to "anon";

grant references on table "public"."stock_history" to "anon";

grant select on table "public"."stock_history" to "anon";

grant trigger on table "public"."stock_history" to "anon";

grant truncate on table "public"."stock_history" to "anon";

grant update on table "public"."stock_history" to "anon";

grant delete on table "public"."stock_history" to "authenticated";

grant insert on table "public"."stock_history" to "authenticated";

grant references on table "public"."stock_history" to "authenticated";

grant select on table "public"."stock_history" to "authenticated";

grant trigger on table "public"."stock_history" to "authenticated";

grant truncate on table "public"."stock_history" to "authenticated";

grant update on table "public"."stock_history" to "authenticated";

grant delete on table "public"."stock_history" to "service_role";

grant insert on table "public"."stock_history" to "service_role";

grant references on table "public"."stock_history" to "service_role";

grant select on table "public"."stock_history" to "service_role";

grant trigger on table "public"."stock_history" to "service_role";

grant truncate on table "public"."stock_history" to "service_role";

grant update on table "public"."stock_history" to "service_role";

grant delete on table "public"."suppliers" to "anon";

grant insert on table "public"."suppliers" to "anon";

grant references on table "public"."suppliers" to "anon";

grant select on table "public"."suppliers" to "anon";

grant trigger on table "public"."suppliers" to "anon";

grant truncate on table "public"."suppliers" to "anon";

grant update on table "public"."suppliers" to "anon";

grant delete on table "public"."suppliers" to "authenticated";

grant insert on table "public"."suppliers" to "authenticated";

grant references on table "public"."suppliers" to "authenticated";

grant select on table "public"."suppliers" to "authenticated";

grant trigger on table "public"."suppliers" to "authenticated";

grant truncate on table "public"."suppliers" to "authenticated";

grant update on table "public"."suppliers" to "authenticated";

grant delete on table "public"."suppliers" to "service_role";

grant insert on table "public"."suppliers" to "service_role";

grant references on table "public"."suppliers" to "service_role";

grant select on table "public"."suppliers" to "service_role";

grant trigger on table "public"."suppliers" to "service_role";

grant truncate on table "public"."suppliers" to "service_role";

grant update on table "public"."suppliers" to "service_role";


  create policy "Allow all operations for authenticated users"
  on "public"."products"
  as permissive
  for all
  to authenticated
using (true)
with check (true);



  create policy "Allow read access for authenticated users"
  on "public"."products"
  as permissive
  for select
  to authenticated
using (true);



  create policy "Allow all operations for authenticated users"
  on "public"."stock_adjustments"
  as permissive
  for all
  to authenticated
using (true)
with check (true);



  create policy "Allow read access for authenticated users"
  on "public"."stock_adjustments"
  as permissive
  for select
  to authenticated
using (true);



  create policy "Allow all operations for authenticated users"
  on "public"."stock_history"
  as permissive
  for all
  to authenticated
using (true)
with check (true);



  create policy "Allow read access for authenticated users"
  on "public"."stock_history"
  as permissive
  for select
  to authenticated
using (true);



  create policy "Allow all operations for authenticated users"
  on "public"."suppliers"
  as permissive
  for all
  to authenticated
using (true)
with check (true);



  create policy "Allow read access for authenticated users"
  on "public"."suppliers"
  as permissive
  for select
  to authenticated
using (true);


CREATE TRIGGER update_products_updated_at BEFORE UPDATE ON public.products FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

CREATE TRIGGER process_stock_adjustment_trigger AFTER INSERT ON public.stock_adjustments FOR EACH ROW EXECUTE FUNCTION public.process_stock_adjustment();

CREATE TRIGGER update_suppliers_updated_at BEFORE UPDATE ON public.suppliers FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();


