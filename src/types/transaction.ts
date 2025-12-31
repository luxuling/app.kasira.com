export interface Sale {
  id: string;
  sale_number: string;
  customer_name: string | null;
  subtotal: number;
  tax: number;
  tax_rate: number;
  discount: number;
  total: number;
  payment_method: string | null;
  payment_received: number;
  change_amount: number;
  status: 'completed' | 'void' | 'refunded';
  notes: string | null;
  created_at: string;
  updated_at: string;
  items_count?: number;
}

export interface SaleItem {
  id: string;
  sale_id: string;
  product_id: string;
  product_name: string;
  sku: string | null;
  quantity: number;
  unit_price: number;
  discount: number;
  subtotal: number;
}

export interface TransactionListFilters {
  search?: string;
  status?: 'all' | 'completed' | 'void' | 'refunded';
  date_from?: string;
  date_to?: string;
  page?: number;
  per_page?: number;
}

export interface TransactionResponse {
  data: Sale[] | null;
  pagination: {
    currentPage: number;
    perPage: number;
    total: number;
    totalPages: number;
    hasNextPage: boolean;
    hasPrevPage: boolean;
  } | null;
  error: unknown;
}

export interface TransactionDetailResponse {
  data: (Sale & { sale_items: SaleItem[] }) | null;
  error: unknown;
}
