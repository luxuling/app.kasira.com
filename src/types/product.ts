export interface Product {
  id: string
  supplier_id: string
  name: string
  sku: string
  description?: string
  buy_price: number
  sell_price: number
  min_stock_level: number
  created_at: string
  updated_at: string
  // Joined data
  suppliers?: Supplier
}

export interface ProductFormData {
  supplier_id: string
  name: string
  sku: string
  description?: string
  buy_price: number
  sell_price: number
  min_stock_level: number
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

// Reuse Supplier type from auth types
export interface Supplier {
  id: string
  name: string
  contact_person: string | null
  email: string | null
  phone: string | null
  address: string | null
  created_at: string
}

// Type for supplier options in dropdowns
export interface SupplierOption {
  id: string
  name: string
}
