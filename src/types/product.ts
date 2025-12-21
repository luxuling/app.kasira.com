import type { Supplier, SupplierOption } from './supplier'

export interface Product {
  id: string
  supplier_id: string
  name: string
  sku: string
  description?: string
  buy_price: number
  sell_price: number
  min_stock_level: number
  current_stock: number
  last_stock_adjustment_id?: string
  created_at: string
  updated_at: string
  suppliers?: Supplier
}

export interface ProductFormData {
  supplier_id: string
  name: string
  sku: string
  description?: string
  buy_price: string; 
  sell_price: string; 
  min_stock_level: string; 
}

export interface ProductListFilters {
  search?: string
  supplier_id?: string
  page?: number
  per_page?: number
}

export interface ProductResponse {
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

export interface ProductDetailResponse {
  data: Product | null
  error: unknown
}

export type { Supplier, SupplierOption }
