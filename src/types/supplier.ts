export interface Supplier {
  id: string
  name: string
  contact_person: string | null
  email: string | null
  phone: string | null
  address: string | null
  created_at: string
  updated_at: string
}

export interface SupplierFormData {
  name: string
  contact_person: string
  email: string
  phone: string
  address: string
}

export interface SupplierListFilters {
  search?: string
  page?: number
  per_page?: number
}

export interface SupplierResponse {
  data: Supplier[] | null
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

export interface SupplierDetailResponse {
  data: Supplier | null
  error: unknown
}

export interface SupplierOption {
  id: string
  name: string
}