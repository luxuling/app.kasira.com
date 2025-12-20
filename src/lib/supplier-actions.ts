import { createClient } from '@/lib/supabase/client'
import type {
  Supplier,
  SupplierFormData,
  SupplierListFilters,
  SupplierResponse,
  SupplierDetailResponse,
  SupplierOption
} from '@/types/supplier'

export const supplierActions = {
  async fetchSuppliers(filters?: SupplierListFilters): Promise<SupplierResponse> {
    try {
      const supabase = createClient()

      const page = filters?.page || 1
      const perPage = filters?.per_page || 10
      const offset = (page - 1) * perPage

      let countQuery = supabase
        .from('suppliers')
        .select('*', { count: 'exact', head: true })

      if (filters?.search) {
        const searchTerm = `%${filters.search.trim()}%`
        countQuery = countQuery.or(`name.ilike.${searchTerm},contact_person.ilike.${searchTerm},email.ilike.${searchTerm}`)
      }

      const { count: totalCount, error: countError } = await countQuery
      if (countError) throw countError

      let query = supabase
        .from('suppliers')
        .select('*')
        .order('name', { ascending: true })
        .range(offset, offset + perPage - 1)

      if (filters?.search) {
        const searchTerm = `%${filters.search.trim()}%`
        query = query.or(`name.ilike.${searchTerm},contact_person.ilike.${searchTerm},email.ilike.${searchTerm}`)
      }

      const { data, error } = await query

      if (error) throw error

      const totalPages = Math.ceil((totalCount || 0) / perPage)

      return {
        data: data as Supplier[] || [],
        pagination: {
          currentPage: page,
          perPage: perPage,
          total: totalCount || 0,
          totalPages: totalPages,
          hasNextPage: page < totalPages,
          hasPrevPage: page > 1
        },
        error: null
      }
    } catch (error) {
      console.error('Error fetching suppliers:', error)
      return {
        data: null,
        pagination: null,
        error
      }
    }
  },

  async fetchSupplier(id: string): Promise<SupplierDetailResponse> {
    try {
      const supabase = createClient()
      const { data, error } = await supabase
        .from('suppliers')
        .select('*')
        .eq('id', id)
        .single()

      if (error) throw error

      return {
        data: data as Supplier,
        error: null
      }
    } catch (error) {
      console.error('Error fetching supplier:', error)
      return {
        data: null,
        error
      }
    }
  },

  async createSupplier(supplierData: SupplierFormData): Promise<SupplierDetailResponse> {
    try {
      const supabase = createClient()

      const data = {
        name: supplierData.name.trim(),
        contact_person: supplierData.contact_person.trim() || null,
        email: supplierData.email.trim() || null,
        phone: supplierData.phone.trim() || null,
        address: supplierData.address.trim() || null
      }

      const { data: result, error } = await supabase
        .from('suppliers')
        .insert([data])
        .select()
        .single()

      if (error) throw error

      return {
        data: result as Supplier,
        error: null
      }
    } catch (error) {
      console.error('Error creating supplier:', error)
      return {
        data: null,
        error
      }
    }
  },

  async updateSupplier(id: string, supplierData: SupplierFormData): Promise<SupplierDetailResponse> {
    try {
      const supabase = createClient()

      const data = {
        name: supplierData.name.trim(),
        contact_person: supplierData.contact_person.trim() || null,
        email: supplierData.email.trim() || null,
        phone: supplierData.phone.trim() || null,
        address: supplierData.address.trim() || null
      }

      const { data: result, error } = await supabase
        .from('suppliers')
        .update(data)
        .eq('id', id)
        .select()
        .single()

      if (error) throw error

      return {
        data: result as Supplier,
        error: null
      }
    } catch (error) {
      console.error('Error updating supplier:', error)
      return {
        data: null,
        error
      }
    }
  },

  async deleteSupplier(id: string): Promise<{ error: unknown }> {
    try {
      const supabase = createClient()

      const { error } = await supabase
        .from('suppliers')
        .delete()
        .eq('id', id)

      if (error) throw error

      return { error: null }
    } catch (error) {
      console.error('Error deleting supplier:', error)
      return { error }
    }
  },

  async searchSuppliersForProducts(
    search: string = '',
    page: number = 1,
    perPage: number = 10
  ): Promise<{ data: SupplierOption[]; hasMore: boolean; nextPage: number | null }> {
    try {
      const supabase = createClient()
      const offset = (page - 1) * perPage

      let query = supabase
        .from('suppliers')
        .select('id, name', { count: 'exact' })
        .order('name', { ascending: true })
        .range(offset, offset + perPage - 1)

      if (search.trim()) {
        const searchTerm = `%${search.trim()}%`
        query = query.ilike('name', searchTerm)
      }

      const { data, error, count } = await query

      if (error) throw error

      const totalItems = count || 0
      const totalPages = Math.ceil(totalItems / perPage)
      const hasMore = page < totalPages

      return {
        data: (data as SupplierOption[]) || [],
        hasMore,
        nextPage: hasMore ? page + 1 : null
      }
    } catch (error) {
      console.error('Error fetching suppliers for products:', error)
      return {
        data: [],
        hasMore: false,
        nextPage: null
      }
    }
  }
}
