export interface CashIn {
  id: string;
  code: string;
  sale_id: string;
  amount: number;
  description: string;
  gross_profit: number;
  net_profit: number;
  created_at: string;
  updated_at: string;
}

export interface CashInWithSale extends CashIn {
  sales: {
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
    status: string;
    created_at: string;
  };
  sale_items: Array<{
    id: string;
    product_id: string;
    product_name: string;
    sku: string | null;
    quantity: number;
    unit_price: number;
    buy_price: number;
    discount: number;
    subtotal: number;
    item_profit: number;
  }>;
}

export interface CashOut {
  id: string;
  code: string;
  stock_adjustment_id: string;
  amount: number;
  description: string;
  created_at: string;
  updated_at: string;
}

export interface CashOutWithAdjustment extends CashOut {
  stock_adjustments: {
    id: string;
    product_id: string;
    adjustment_type: string;
    quantity: number;
    reason: string;
    reference_no: string | null;
    notes: string | null;
    created_at: string;
  };
  products: {
    id: string;
    name: string;
    sku: string | null;
    buy_price: number;
    sell_price: number;
  };
}

export interface CashInListFilters {
  search?: string;
  date_from?: string;
  date_to?: string;
  page?: number;
  per_page?: number;
}

export interface CashOutListFilters {
  search?: string;
  date_from?: string;
  date_to?: string;
  page?: number;
  per_page?: number;
}

export interface FinanceResponse<T> {
  data: T[] | null;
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

export interface FinanceDetailResponse<T> {
  data: T | null;
  error: unknown;
}

export interface ExpenseCategory {
  id: string;
  name: string;
  description: string | null;
  created_at: string;
  updated_at: string;
}

export interface Expense {
  id: string;
  code: string;
  amount: number;
  category_id: string;
  notes: string | null;
  expense_date: string;
  created_at: string;
  updated_at: string;
}

export interface ExpenseWithCategory extends Expense {
  expense_categories: ExpenseCategory;
}

export interface ExpenseCategoryFormData {
  name: string;
  description: string;
}

export interface ExpenseFormData {
  category_id: string;
  amount: string;
  notes: string;
  expense_date: Date;
}

export interface ExpenseCategoryListFilters {
  search?: string;
  page?: number;
  per_page?: number;
}

export interface ExpenseListFilters {
  search?: string;
  category_id?: string;
  date_from?: string;
  date_to?: string;
  page?: number;
  per_page?: number;
}

export interface ExpenseOption {
  value: string;
  label: string;
}
