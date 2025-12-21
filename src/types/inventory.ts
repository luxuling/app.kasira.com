import type { Product } from './product'

export interface InventoryRPCResponse {
  id: string
  supplier_id: string
  name: string
  sku: string | null
  description: string | null
  buy_price: number
  sell_price: number
  current_stock: number
  min_stock_level: number | null
  created_at: string
  updated_at: string
  supplier_name: string | null
  supplier_contact_person: string | null
  supplier_email: string | null
  supplier_phone: string | null
  total_count: number
}

export interface StockAdjustment {
  id: string
  product_id: string
  adjustment_type: 'in' | 'out';
  quantity: number
  reason: string
  reference_no?: string
  notes?: string
  created_by: string
  created_at: string
  products?: Product
}

export interface StockHistory {
  id: string
  product_id: string
  adjustment_id?: string
  change_type: string // 'purchase' | 'sale' | 'adjustment' | 'return'
  quantity_change: number
  quantity_before: number
  quantity_after: number
  reference_no?: string
  notes?: string
  created_by?: string
  created_at: string
  products?: Product
  stock_adjustments?: {
    id: string
    reason: string
    reference_no?: string
  }
}

export interface StockAdjustmentForm {
  product_id: string
  adjustment_type: 'in' | 'out'
  quantity: string; 
  reason: string
  notes?: string
}

export interface InventoryListFilters {
  search?: string
  stock_status?: 'all' | 'low' | 'out' | 'normal'
  supplier_id?: string
  page?: number
  per_page?: number
}

export interface InventoryResponse {
  data: Product[] | null
  pagination: {
    currentPage: number
    perPage: number
    total: number
    totalPages: number
    hasNextPage: boolean
    hasPrevPage: boolean
  } | null
  error: unknown
}

export interface StockHistoryResponse {
  data: StockHistory[] | null
  pagination: {
    currentPage: number
    perPage: number
    total: number
    totalPages: number
    hasNextPage: boolean
    hasPrevPage: boolean
  } | null
  error: unknown
}

export interface StockAdjustmentResponse {
  data: StockAdjustment | null
  error: unknown
}
