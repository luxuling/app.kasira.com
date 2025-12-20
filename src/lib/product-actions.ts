import { createClient } from '@/lib/supabase/client'
import type {
  Product,
  ProductFormData,
  ProductListFilters,
  ProductResponse,
  ProductDetailResponse,
} from '@/types/product'

export const productActions = {
  /**
   * Fetch all products with optional filters and supplier data
   */
  async fetchProducts(filters?: ProductListFilters): Promise<ProductResponse> {
    try {
      const supabase = createClient()

      const page = filters?.page || 1
      const perPage = filters?.per_page || 10
      const offset = (page - 1) * perPage

      let countQuery = supabase
        .from('products')
        .select('*', { count: 'exact', head: true })

      if (filters?.search) {
        const searchTerm = `%${filters.search.trim()}%`
        console.log(searchTerm)
        countQuery = countQuery
          .or(`name.ilike.${searchTerm},sku.ilike.${searchTerm}`)
      }

      if (filters?.supplier_id) {
        countQuery = countQuery.eq('supplier_id', filters.supplier_id)
      }

      const { count: totalCount, error: countError } = await countQuery
      if (countError) throw countError

      let query = supabase
        .from('products')
        .select(`
          *,
          suppliers (
            id,
            name,
            contact_person,
            email,
            phone
          )
        `)
        .order('name', { ascending: true })
        .range(offset, offset + perPage - 1)

      // Apply search filter
      if (filters?.search) {
        const searchTerm = `%${filters.search.trim()}%`
        console.log(searchTerm)
        query = query
          .or(`name.ilike.${searchTerm},sku.ilike.${searchTerm}`)
      }

      // Apply supplier filter
      if (filters?.supplier_id) {
        query = query.eq('supplier_id', filters.supplier_id)
      }

      const { data, error } = await query

      if (error) throw error

      const totalPages = Math.ceil((totalCount || 0) / perPage)

      return {
        data: data as Product[] || [],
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
      console.error('Error fetching products:', error)
      return {
        data: null,
        pagination: null,
        error
      }
    }
  },

  /**
   * Fetch single product by ID with supplier data
   */
  async fetchProduct(id: string): Promise<ProductDetailResponse> {
    try {
      const supabase = createClient()
      const { data, error } = await supabase
        .from('products')
        .select(`
          *,
          suppliers (
            id,
            name,
            contact_person,
            email,
            phone,
            address
          )
        `)
        .eq('id', id)
        .single()

      if (error) throw error

      return {
        data: data as Product,
        error: null
      }
    } catch (error) {
      console.error('Error fetching product:', error)
      return {
        data: null,
        error
      }
    }
  },

  /**
   * Create new product
   */
  async createProduct(productData: ProductFormData): Promise<ProductDetailResponse> {
    try {
      const supabase = createClient()

      // Prepare product data
      const data = {
        supplier_id: productData.supplier_id,
        name: productData.name.trim(),
        sku: productData.sku.trim(),
        description: productData.description?.trim() || null,
        buy_price: parseFloat(productData.buy_price.toString()),
        sell_price: parseFloat(productData.sell_price.toString()),
        min_stock_level: parseInt(productData.min_stock_level.toString()),
        current_stock: 0 // Initialize with 0 stock
      }

      const { data: result, error } = await supabase
        .from('products')
        .insert([data])
        .select(`
          *,
          suppliers (
            id,
            name,
            contact_person,
            email,
            phone
          )
        `)
        .single()

      if (error) throw error

      return {
        data: result as Product,
        error: null
      }
    } catch (error) {
      console.error('Error creating product:', error)
      return {
        data: null,
        error
      }
    }
  },

  /**
   * Update existing product
   */
  async updateProduct(id: string, productData: ProductFormData): Promise<ProductDetailResponse> {
    try {
      const supabase = createClient()

      // Prepare update data
      const data = {
        supplier_id: productData.supplier_id,
        name: productData.name.trim(),
        sku: productData.sku.trim(),
        description: productData.description?.trim() || null,
        buy_price: parseFloat(productData.buy_price.toString()),
        sell_price: parseFloat(productData.sell_price.toString()),
        min_stock_level: parseInt(productData.min_stock_level.toString())
      }

      const { data: result, error } = await supabase
        .from('products')
        .update(data)
        .eq('id', id)
        .select(`
          *,
          suppliers (
            id,
            name,
            contact_person,
            email,
            phone
          )
        `)
        .single()

      if (error) throw error

      return {
        data: result as Product,
        error: null
      }
    } catch (error) {
      console.error('Error updating product:', error)
      return {
        data: null,
        error
      }
    }
  },

  /**
   * Delete product (hard delete - will destroy history)
   */
  async deleteProduct(id: string): Promise<{ error: unknown }> {
    try {
      const supabase = createClient()

      const { error } = await supabase
        .from('products')
        .delete()
        .eq('id', id)

      if (error) throw error

      return { error: null }
    } catch (error) {
      console.error('Error deleting product:', error)
      return { error }
    }
  },

  /**
   * Check SKU uniqueness
   */
  async isSKUUnique(sku: string, excludeId?: string): Promise<boolean> {
    try {
      const supabase = createClient()
      let query = supabase
        .from('products')
        .select('id')
        .eq('sku', sku.trim())

      // If updating, exclude current product from check
      if (excludeId) {
        query = query.neq('id', excludeId)
      }

      const { data, error } = await query.limit(1)

      if (error) throw error

      // If no data found, SKU is unique
      return !data || data.length === 0
    } catch (error) {
      console.error('Error checking SKU uniqueness:', error)
      return false
    }
  },
}
