import { createClient } from '@/lib/supabase/client'

/**
 * Generate SKU from product name
 * Format: UPPERCASE-NAME-LAST4DIGITS
 * Example: "Wireless Mouse" -> "WIRELESS-MOUSE-1234"
 */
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

/**
 * Validate SKU uniqueness against database
 * @param sku - SKU to validate
 * @param excludeId - Optional product ID to exclude from check (for updates)
 * @returns Promise<boolean> - true if SKU is unique, false if already exists
 */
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

/**
 * Format and clean SKU input
 * @param sku - Raw SKU input
 * @returns Formatted SKU
 */
export const formatSKU = (sku: string): string => {
  return sku
    .toUpperCase()
    .replace(/[^A-Z0-9\s-]/g, '') // Allow only alphanumeric, spaces, and hyphens
    .replace(/\s+/g, '-') // Replace spaces with hyphens
    .trim()
}

/**
 * Check if SKU is valid format
 * @param sku - SKU to validate
 * @returns boolean - true if format is valid
 */
export const isValidSKUFormat = (sku: string): boolean => {
  if (!sku || sku.trim().length === 0) {
    return false
  }

  // SKU should be 3-50 characters, alphanumeric and hyphens only
  const skuPattern = /^[A-Z0-9-]{3,50}$/
  return skuPattern.test(sku.trim())
}