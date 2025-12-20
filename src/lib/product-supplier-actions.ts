import { createClient } from '@/lib/supabase/client'
import type { SupplierOption } from '@/types/product'

interface PaginatedSupplierResponse {
  data: SupplierOption[]
  hasMore: boolean
  nextPage: number | null
}

export const productSupplierActions = {
  /**
   * Fetch suppliers with pagination for product forms and filters
   */
  async fetchSuppliers(
    search: string = '', 
    page: number = 1, 
    perPage: number = 10
  ): Promise<PaginatedSupplierResponse> {
    try {
      const supabase = createClient()
      const offset = (page - 1) * perPage

      let query = supabase
        .from('suppliers')
        .select('id, name', { count: 'exact' })
        .order('name', { ascending: true })
        .range(offset, offset + perPage - 1)

      // Apply search filter
      if (search.trim()) {
        const searchTerm = `%${search.toLowerCase()}%`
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
      console.error('Error fetching suppliers:', error)
      return {
        data: [],
        hasMore: false,
        nextPage: null
      }
    }
  }
}