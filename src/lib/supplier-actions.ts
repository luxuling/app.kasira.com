import { createClient } from '@/lib/supabase/client'
import type { SupplierOption } from '@/types/product'

const ITEMS_PER_PAGE = 20

export const supplierActions = {
  /**
   * Fetch suppliers with pagination
   */
  async fetchSuppliers(page: number = 1, search?: string): Promise<{
    data: SupplierOption[]
    error: unknown
    hasMore: boolean
  }> {
    try {
      const supabase = createClient()
      let query = supabase
        .from('suppliers')
        .select('id, name', { count: 'exact' })
        .order('name', { ascending: true })
        .range((page - 1) * ITEMS_PER_PAGE, page * ITEMS_PER_PAGE - 1)

      // Apply search filter if provided
      if (search && search.trim()) {
        const searchTerm = `%${search.toLowerCase()}%`
        query = query.ilike('name', searchTerm)
      }

      const { data, error, count } = await query

      if (error) throw error

      const totalItems = count || 0
      const currentPageCount = data?.length || 0
      const hasMore = (page - 1) * ITEMS_PER_PAGE + currentPageCount < totalItems

      return {
        data: (data || []).map(supplier => ({
          id: supplier.id,
          name: supplier.name
        })),
        error: null,
        hasMore
      }
    } catch (error) {
      console.error('Error fetching suppliers:', error)
      return {
        data: [],
        error,
        hasMore: false
      }
    }
  },

  /**
   * Search suppliers (for autocomplete)
   */
  async searchSuppliers(query: string): Promise<SupplierOption[]> {
    try {
      const supabase = createClient()
      
      if (!query.trim()) {
        const { data } = await supabase
          .from('suppliers')
          .select('id, name')
          .order('name', { ascending: true })
          .limit(50)
        
        return (data || []).map(supplier => ({
          id: supplier.id,
          name: supplier.name
        }))
      }

      const { data } = await supabase
        .from('suppliers')
        .select('id, name')
        .ilike('name', `%${query.toLowerCase()}%`)
        .order('name', { ascending: true })
        .limit(50)

      return (data || []).map(supplier => ({
        id: supplier.id,
        name: supplier.name
      }))
    } catch (error) {
      console.error('Error searching suppliers:', error)
      return []
    }
  }
}