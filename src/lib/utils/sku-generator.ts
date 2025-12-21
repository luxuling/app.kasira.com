import { createClient } from '@/lib/supabase/client'

export const generateSKU = (name: string): string => {
  if (!name || name.trim().length === 0) {
    return ''
  }

  return name
    .toUpperCase()
    .replace(/[^A-Z0-9\s]/g, '') // Remove special characters
    .replace(/\s+/g, '-') // Replace spaces with hyphens
    .slice(0, 10) // Limit to 10 characters
    + '-' + Date.now().toString().slice(-4) // Add timestamp suffix
}

export const validateSKU = async (sku: string, excludeId?: string): Promise<boolean> => {
  if (!sku || sku.trim().length === 0) {
    return false
  }

  try {
    const supabase = createClient()
    let query = supabase
      .from('products')
      .select('id')
      .eq('sku', sku.trim())
      .single()

    // If updating, exclude current product from check
    if (excludeId) {
      query = supabase
        .from('products')
        .select('id')
        .eq('sku', sku.trim())
        .neq('id', excludeId)
        .single()
    }

    const { data, error } = await query

    // If no data found, SKU is unique
    if (error && error.code === 'PGRST116') {
      return true
    }

    // If data found, SKU already exists
    if (data) {
      return false
    }

    // For any other errors, assume SKU is not unique to be safe
    return false
  } catch (error) {
    console.error('Error validating SKU:', error)
    return false
  }
}

export const formatSKU = (sku: string): string => {
  return sku
    .toUpperCase()
    .replace(/[^A-Z0-9\s-]/g, '') // Allow only alphanumeric, spaces, and hyphens
    .replace(/\s+/g, '-') // Replace spaces with hyphens
    .trim()
}

export const isValidSKUFormat = (sku: string): boolean => {
  if (!sku || sku.trim().length === 0) {
    return false
  }

  const skuPattern = /^[A-Z0-9-]{3,50}$/
  return skuPattern.test(sku.trim())
}
