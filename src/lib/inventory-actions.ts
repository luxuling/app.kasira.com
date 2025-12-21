import { createClient } from '@/lib/supabase/client'
import type {
  StockAdjustment,
  StockHistory,
  StockAdjustmentForm,
  InventoryListFilters,
  InventoryResponse,
  StockHistoryResponse,
  StockAdjustmentResponse,
  InventoryRPCResponse
} from '@/types/inventory'
import type { Product } from '@/types/product'
import { decimalInputToNumber } from './utils/number-formatter'

export const inventoryActions = {
  async fetchInventory(filters?: InventoryListFilters): Promise<InventoryResponse> {
    try {
      const supabase = createClient()
      const page = filters?.page || 1
      const perPage = filters?.per_page || 10
      const offset = (page - 1) * perPage

      const { data, error } = await supabase.rpc('get_inventory_with_filters', {
        search_param: filters?.search || null,
        stock_status_param: filters?.stock_status || 'all',
        supplier_id_param: filters?.supplier_id || null,
        order_by_param: 'name',
        order_direction_param: 'asc',
        limit_param: perPage,
        offset_param: offset
      })

      if (error) throw error

      const totalCount = data && data.length > 0 ? data[0].total_count : 0
      const totalPages = Math.ceil(Number(totalCount) / perPage)

      const products = (data || []).map((row: InventoryRPCResponse) => ({
        id: row.id,
        supplier_id: row.supplier_id,
        name: row.name,
        sku: row.sku,
        description: row.description,
        buy_price: row.buy_price,
        sell_price: row.sell_price,
        current_stock: row.current_stock,
        min_stock_level: row.min_stock_level,
        created_at: row.created_at,
        updated_at: row.updated_at,
        suppliers: {
          id: row.supplier_id,
          name: row.supplier_name,
          contact_person: row.supplier_contact_person,
          email: row.supplier_email,
          phone: row.supplier_phone
        }
      }))

      return {
        data: products as Product[],
        pagination: {
          currentPage: page,
          perPage: perPage,
          total: Number(totalCount),
          totalPages: totalPages,
          hasNextPage: page < totalPages,
          hasPrevPage: page > 1
        },
        error: null
      }
    } catch (error) {
      console.error('Error fetching inventory:', error)
      return {
        data: null,
        pagination: null,
        error
      }
    }
  },

  async createStockAdjustment(adjustmentData: StockAdjustmentForm): Promise<StockAdjustmentResponse> {
    try {
      const supabase = createClient()

      const { data: { user } } = await supabase.auth.getUser()
      if (!user) {
        throw new Error('User not authenticated')
      }

      if (adjustmentData.adjustment_type === 'out') {
        const { data: product, error: productError } = await supabase
          .from('products')
          .select('current_stock')
          .eq('id', adjustmentData.product_id)
          .single()

        if (productError) throw productError
        if (!product) throw new Error('Product not found')

        const currentStock = product.current_stock || 0
        if (currentStock < adjustmentData.quantity) {
          throw new Error('Insufficient stock for OUT adjustment')
        }
      }

      const { data: adjustment, error: adjustmentError } = await supabase
        .from('stock_adjustments')
        .insert([{
          product_id: adjustmentData.product_id,
          adjustment_type: adjustmentData.adjustment_type,
          quantity: decimalInputToNumber(adjustmentData.quantity),
          reason: adjustmentData.reason.trim(),
          notes: adjustmentData.notes?.trim() || null,
          created_by: user.id
        }])
        .select(`
          *,
          products (
            id,
            name,
            sku,
            current_stock,
            min_stock_level,
            suppliers (
              id,
              name
            )
          )
        `)
        .single()

      if (adjustmentError) throw adjustmentError

      return {
        data: adjustment as StockAdjustment,
        error: null
      }
    } catch (error) {
      console.error('Error creating stock adjustment:', error)
      return {
        data: null,
        error
      }
    }
  },

  async fetchStockHistory(
    productId: string,
    filters?: { page?: number; per_page?: number }
  ): Promise<StockHistoryResponse> {
    try {
      const supabase = createClient()

      const page = filters?.page || 1
      const perPage = filters?.per_page || 10
      const offset = (page - 1) * perPage

      const countQuery = supabase
        .from('stock_history')
        .select('*', { count: 'exact', head: true })
        .eq('product_id', productId)

      const { count: totalCount, error: countError } = await countQuery
      if (countError) throw countError

      const { data, error } = await supabase
        .from('stock_history')
        .select(`
          *,
          products (
            id,
            name,
            sku,
            suppliers (
              id,
              name
            )
          ),
          stock_adjustments (
            id,
            reason,
            reference_no
          )
        `)
        .eq('product_id', productId)
        .order('created_at', { ascending: false })
        .range(offset, offset + perPage - 1)

      if (error) throw error

      const totalPages = Math.ceil((totalCount || 0) / perPage)

      return {
        data: data as StockHistory[] || [],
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
      console.error('Error fetching stock history:', error)
      return {
        data: null,
        pagination: null,
        error
      }
    }
  },

  async fetchLowStockProducts(): Promise<Product[]> {
    try {
      const supabase = createClient()

      const { data, error } = await supabase.rpc('get_inventory_with_filters', {
        search_param: null,
        stock_status_param: 'low',
        supplier_id_param: null,
        order_by_param: 'current_stock',
        order_direction_param: 'asc',
        limit_param: 100,
        offset_param: 0
      })

      if (error) throw error

      const products = (data || []).map((row: InventoryRPCResponse) => ({
        id: row.id,
        supplier_id: row.supplier_id,
        name: row.name,
        sku: row.sku,
        description: row.description,
        buy_price: row.buy_price,
        sell_price: row.sell_price,
        current_stock: row.current_stock,
        min_stock_level: row.min_stock_level,
        created_at: row.created_at,
        updated_at: row.updated_at,
        suppliers: {
          id: row.supplier_id,
          name: row.supplier_name,
          contact_person: row.supplier_contact_person,
          email: row.supplier_email,
          phone: row.supplier_phone
        }
      }))

      return products as Product[]
    } catch (error) {
      console.error('Error fetching low stock products:', error)
      return []
    }
  },

  async fetchRecentAdjustments(limit: number = 10): Promise<StockAdjustment[]> {
    try {
      const supabase = createClient()

      const { data, error } = await supabase
        .from('stock_adjustments')
        .select(`
          *,
          products (
            id,
            name,
            sku,
            suppliers (
              id,
              name
            )
          )
        `)
        .order('created_at', { ascending: false })
        .limit(limit)

      if (error) throw error

      return data as StockAdjustment[] || []
    } catch (error) {
      console.error('Error fetching recent adjustments:', error)
      return []
    }
  }
}
