'use client'

import * as React from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { productActions } from '@/lib/product-actions'
import { supplierActions } from '@/lib/supplier-actions'
import { routes } from '@/lib/routes'
import { generateSKU, formatSKU, validateSKU } from '@/lib/utils/sku-generator'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { ModalSelect } from '@/components/ui/modal-select'
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'
import { PageContainer, PageHeader, PageTitle, PageContent } from '@/components/ui/page-container'
import { Badge } from '@/components/ui/badge'
import { ArrowLeft, Loader2, Check, X, RefreshCw } from 'lucide-react'
import { toast } from 'sonner'
import type { ProductFormData } from '@/types/product'
import type { SupplierOption } from '@/types/supplier'

type ProductFormViewProps = {
  productId?: string
}

export default function ProductFormView({ productId }: ProductFormViewProps) {
  const router = useRouter()
  const isEditMode = !!productId

  const [isLoading, setIsLoading] = React.useState(isEditMode)
  const [isSubmitting, setIsSubmitting] = React.useState(false)
  const [suppliers, setSuppliers] = React.useState<SupplierOption[]>([])
  const [suppliersLoading, setSuppliersLoading] = React.useState(false)
  const [hasMoreSuppliers, setHasMoreSuppliers] = React.useState(true)
  const [supplierPage, setSupplierPage] = React.useState(1)
  const [formData, setFormData] = React.useState<ProductFormData>({
    supplier_id: '',
    name: '',
    sku: '',
    description: '',
    buy_price: 0,
    sell_price: 0,
    min_stock_level: 0,
  })
  const [skuValidation, setSkuValidation] = React.useState<{
    isValid: boolean | null
    isChecking: boolean
    message: string
  }>({
    isValid: null,
    isChecking: false,
    message: ''
  })
  const [priceValidation, setPriceValidation] = React.useState<{
    isValid: boolean
    message: string
  }>({
    isValid: true,
    message: ''
  })

  // Fetch suppliers with pagination
  const fetchSuppliers = React.useCallback(async (page: number = 1, append: boolean = false) => {
    try {
      setSuppliersLoading(true)
      const { data, hasMore } = await supplierActions.searchSuppliersForProducts('', page, 10)
      
      if (append) {
        setSuppliers(prev => [...prev, ...data])
      } else {
        setSuppliers(data)
      }
      
      setHasMoreSuppliers(hasMore)
    } catch (error) {
      console.error('Error fetching suppliers:', error)
    } finally {
      setSuppliersLoading(false)
    }
  }, [])

  // Load more suppliers for infinite scroll
  const loadMoreSuppliers = React.useCallback(() => {
    if (suppliersLoading || !hasMoreSuppliers) return
    const nextPage = supplierPage + 1
    setSupplierPage(nextPage)
    fetchSuppliers(nextPage, true)
  }, [supplierPage, suppliersLoading, hasMoreSuppliers, fetchSuppliers])

  // Fetch product data in edit mode
  const fetchProduct = React.useCallback(async () => {
    if (!isEditMode) return

    try {
      setIsLoading(true)
      const { data, error } = await productActions.fetchProduct(productId!)

      if (error) throw error

      if (data) {
        setFormData({
          supplier_id: data.supplier_id,
          name: data.name,
          sku: data.sku,
          description: data.description || '',
          buy_price: data.buy_price,
          sell_price: data.sell_price,
          min_stock_level: data.min_stock_level,
        })
      }
    } catch (error) {
      toast.error('Failed to load product', {
        description: error instanceof Error ? error.message : 'Unknown error',
      })
      router.push(routes.products.list)
    } finally {
      setIsLoading(false)
    }
  }, [isEditMode, productId, router])

  React.useEffect(() => {
    fetchSuppliers()
    fetchProduct()
  }, [fetchSuppliers, fetchProduct])

  // Handle name change and auto-generate SKU
  const handleNameChange = (value: string) => {
    setFormData(prev => ({ ...prev, name: value }))
    
    // Auto-generate SKU if current SKU is empty or matches auto-generated pattern
    if (!formData.sku || formData.sku.includes('-')) {
      const generatedSKU = generateSKU(value)
      setFormData(prev => ({ ...prev, sku: generatedSKU }))
      setSkuValidation({ isValid: null, isChecking: false, message: '' })
    }
  }

  // Handle SKU change with validation
  const handleSKUChange = async (value: string) => {
    const formattedSKU = formatSKU(value)
    setFormData(prev => ({ ...prev, sku: formattedSKU }))

    if (formattedSKU.length < 3) {
      setSkuValidation({
        isValid: false,
        isChecking: false,
        message: 'SKU must be at least 3 characters'
      })
      return
    }

    // Check SKU uniqueness
    setSkuValidation({ isValid: null, isChecking: true, message: 'Checking...' })
    
    try {
      const isUnique = await validateSKU(formattedSKU, productId)
      setSkuValidation({
        isValid: isUnique,
        isChecking: false,
        message: isUnique ? 'SKU is available' : 'SKU already exists'
      })
    } catch {
      setSkuValidation({
        isValid: false,
        isChecking: false,
        message: 'Error checking SKU'
      })
    }
  }

  // Handle price validation
  const handlePriceChange = (field: 'buy_price' | 'sell_price', value: string) => {
    const numValue = parseFloat(value) || 0
    setFormData(prev => ({ ...prev, [field]: numValue }))

    // Validate sell price > buy price
    if (field === 'sell_price' && formData.buy_price > 0) {
      if (numValue <= formData.buy_price) {
        setPriceValidation({
          isValid: false,
          message: 'Sell price must be greater than buy price'
        })
      } else {
        setPriceValidation({ isValid: true, message: '' })
      }
    } else if (field === 'buy_price' && formData.sell_price > 0) {
      if (numValue >= formData.sell_price) {
        setPriceValidation({
          isValid: false,
          message: 'Buy price must be less than sell price'
        })
      } else {
        setPriceValidation({ isValid: true, message: '' })
      }
    }
  }

  // Handle form submission
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()

    // Validation
    if (!formData.name.trim()) {
      toast.error('Validation Error', {
        description: 'Product name is required',
      })
      return
    }

    if (!formData.supplier_id) {
      toast.error('Validation Error', {
        description: 'Supplier is required',
      })
      return
    }

    if (!formData.sku.trim()) {
      toast.error('Validation Error', {
        description: 'SKU is required',
      })
      return
    }

    if (skuValidation.isValid === false) {
      toast.error('Validation Error', {
        description: 'Please fix SKU validation errors',
      })
      return
    }

    if (!priceValidation.isValid) {
      toast.error('Validation Error', {
        description: priceValidation.message,
      })
      return
    }

    try {
      setIsSubmitting(true)

      if (isEditMode) {
        // Update existing product
        const { error } = await productActions.updateProduct(productId!, formData)

        if (error) throw error

        toast.success('Product updated', {
          description: 'The product has been successfully updated.',
        })
      } else {
        // Create new product
        const { error } = await productActions.createProduct(formData)

        if (error) throw error

        toast.success('Product created', {
          description: 'The product has been successfully created.',
        })
      }

      router.push(routes.products.list)
    } catch (error) {
      toast.error(isEditMode ? 'Failed to update product' : 'Failed to create product', {
        description: error instanceof Error ? error.message : 'Unknown error',
      })
    } finally {
      setIsSubmitting(false)
    }
  }

  if (isLoading) {
    return (
      <PageContainer>
        <PageHeader>
          <div className="flex items-center gap-4">
            <Button variant="ghost" size="icon" asChild>
              <Link href={routes.products.list}>
                <ArrowLeft className="h-4 w-4" />
              </Link>
            </Button>
            <PageTitle description={isEditMode ? "Edit product information"
              : "Add a new product to your catalog"}>
              {isEditMode ? 'Edit Product' : 'Create Product'}
            </PageTitle>
          </div>
        </PageHeader>
        <PageContent>
          <div className="flex items-center justify-center py-12">
            <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
          </div>
        </PageContent>
      </PageContainer>
    )
  }

  return (
    <PageContainer>
      <PageHeader>
        <div className="flex items-center gap-4">
          <Button variant="ghost" size="icon" asChild>
            <Link href={routes.products.list}>
              <ArrowLeft className="h-4 w-4" />
            </Link>
          </Button>
          <PageTitle description={isEditMode ? "Edit product information"
            : "Add a new product to your catalog"}>
            {isEditMode ? 'Edit Product' : 'Create Product'}
          </PageTitle>
        </div>
      </PageHeader>

      <PageContent>
        <form onSubmit={handleSubmit}>
          <div className="grid gap-6 lg:grid-cols-3">
            <div className="lg:col-span-2 space-y-6">
              <Card>
                <CardHeader>
                  <CardTitle>Product Information</CardTitle>
                  <CardDescription>
                    {isEditMode ? 'Update the details of the product' : 'Enter the basic details of the product'}
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  {/* Product Name */}
                  <div className="space-y-2">
                    <Label htmlFor="name">
                      Product Name <span className="text-destructive">*</span>
                    </Label>
                    <Input 
                      id="name" 
                      name="name" 
                      placeholder="Enter product name" 
                      value={formData.name}
                      onChange={(e) => handleNameChange(e.target.value)}
                      required 
                      disabled={isSubmitting} 
                    />
                  </div>

                  {/* SKU */}
                  <div className="space-y-2">
                    <div className="flex items-center gap-2">
                      <Label htmlFor="sku">
                        SKU <span className="text-destructive">*</span>
                      </Label>
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        onClick={() => {
                          const generatedSKU = generateSKU(formData.name)
                          setFormData(prev => ({ ...prev, sku: generatedSKU }))
                          setSkuValidation({ isValid: null, isChecking: false, message: '' })
                        }}
                        disabled={isSubmitting || !formData.name.trim()}
                      >
                        <RefreshCw className="h-3 w-3 mr-1" />
                        Generate
                      </Button>
                    </div>
                    <div className="relative">
                      <Input 
                        id="sku" 
                        name="sku" 
                        placeholder="Auto-generated or enter manually" 
                        value={formData.sku}
                        onChange={(e) => handleSKUChange(e.target.value)}
                        required 
                        disabled={isSubmitting}
                        className={skuValidation.isValid === false ? 'border-destructive' : ''}
                      />
                      {skuValidation.isChecking && (
                        <div className="absolute right-3 top-1/2 -translate-y-1/2">
                          <Loader2 className="h-4 w-4 animate-spin text-muted-foreground" />
                        </div>
                      )}
                      {skuValidation.isValid === true && (
                        <div className="absolute right-3 top-1/2 -translate-y-1/2">
                          <Check className="h-4 w-4 text-green-600" />
                        </div>
                      )}
                      {skuValidation.isValid === false && (
                        <div className="absolute right-3 top-1/2 -translate-y-1/2">
                          <X className="h-4 w-4 text-destructive" />
                        </div>
                      )}
                    </div>
                    {skuValidation.message && (
                      <p className={`text-xs ${skuValidation.isValid === false ? 'text-destructive' : 'text-muted-foreground'}`}>
                        {skuValidation.message}
                      </p>
                    )}
                  </div>

                  {/* Supplier */}
                  <div className="space-y-2">
                    <Label htmlFor="supplier_id">
                      Supplier <span className="text-destructive">*</span>
                    </Label>
                    <ModalSelect
                      value={formData.supplier_id}
                      onValueChange={(value) => setFormData(prev => ({ ...prev, supplier_id: value }))}
                      options={suppliers}
                      placeholder="Select a supplier"
                      searchPlaceholder="Search suppliers..."
                      emptyMessage="No suppliers found"
                      loading={suppliersLoading}
                      onLoadMore={loadMoreSuppliers}
                      hasNextPage={hasMoreSuppliers}
                      disabled={isSubmitting}
                    />
                  </div>

                  {/* Description */}
                  <div className="space-y-2">
                    <Label htmlFor="description">Description</Label>
                    <Textarea 
                      id="description" 
                      name="description" 
                      placeholder="Enter product description" 
                      value={formData.description}
                      onChange={(e) => setFormData(prev => ({ ...prev, description: e.target.value }))}
                      disabled={isSubmitting} 
                      rows={3} 
                    />
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>Pricing & Stock</CardTitle>
                  <CardDescription>
                    Set pricing and minimum stock level
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="grid gap-4 sm:grid-cols-2">
                    {/* Buy Price */}
                    <div className="space-y-2">
                      <Label htmlFor="buy_price">
                        Buy Price <span className="text-destructive">*</span>
                      </Label>
                      <Input 
                        id="buy_price" 
                        name="buy_price" 
                        type="number" 
                        step="0.01" 
                        min="0" 
                        placeholder="0.00"
                        value={formData.buy_price}
                        onChange={(e) => handlePriceChange('buy_price', e.target.value)}
                        required 
                        disabled={isSubmitting}
                        className={!priceValidation.isValid ? 'border-destructive' : ''}
                      />
                    </div>

                    {/* Sell Price */}
                    <div className="space-y-2">
                      <Label htmlFor="sell_price">
                        Sell Price <span className="text-destructive">*</span>
                      </Label>
                      <Input 
                        id="sell_price" 
                        name="sell_price" 
                        type="number" 
                        step="0.01" 
                        min="0" 
                        placeholder="0.00"
                        value={formData.sell_price}
                        onChange={(e) => handlePriceChange('sell_price', e.target.value)}
                        required 
                        disabled={isSubmitting}
                        className={!priceValidation.isValid ? 'border-destructive' : ''}
                      />
                    </div>
                  </div>

                  {priceValidation.message && (
                    <p className="text-xs text-destructive">
                      {priceValidation.message}
                    </p>
                  )}

                  {/* Min Stock Level */}
                  <div className="space-y-2">
                    <Label htmlFor="min_stock_level">
                      Min Stock Level <span className="text-destructive">*</span>
                    </Label>
                    <Input 
                      id="min_stock_level" 
                      name="min_stock_level" 
                      type="number" 
                      min="0" 
                      placeholder="0"
                      value={formData.min_stock_level}
                      onChange={(e) => setFormData(prev => ({ ...prev, min_stock_level: parseInt(e.target.value) || 0 }))}
                      required 
                      disabled={isSubmitting} 
                    />
                    <p className="text-xs text-muted-foreground">
                      Alert when stock falls below this level
                    </p>
                  </div>
                </CardContent>
              </Card>
            </div>

            <div className="space-y-6">
              <Card>
                <CardHeader>
                  <CardTitle>Actions</CardTitle>
                  <CardDescription>
                    Save or cancel your changes
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <Button 
                    type="submit" 
                    className="w-full" 
                    disabled={isSubmitting || skuValidation.isValid === false || !priceValidation.isValid}
                  >
                    {isSubmitting
                      ? (isEditMode ? 'Updating...' : 'Creating...')
                      : (isEditMode ? 'Update Product' : 'Create Product')
                    }
                  </Button>
                  <Button type="button" variant="outline" className="w-full" asChild disabled={isSubmitting}>
                    <Link href={routes.products.list}>Cancel</Link>
                  </Button>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>Information</CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-sm text-muted-foreground">
                    Fields marked with <span className="text-destructive">*</span> are required. 
                    SKU is auto-generated from product name but can be manually edited.
                  </p>
                  <div className="mt-4 space-y-2">
                    <div className="flex items-center gap-2">
                      <Badge variant={skuValidation.isValid === true ? 'default' : 'secondary'}>
                        SKU
                      </Badge>
                      {skuValidation.isValid === true && (
                        <span className="text-xs text-green-600">Available</span>
                      )}
                      {skuValidation.isValid === false && (
                        <span className="text-xs text-destructive">Invalid</span>
                      )}
                    </div>
                    <div className="flex items-center gap-2">
                      <Badge variant={priceValidation.isValid ? 'default' : 'destructive'}>
                        Pricing
                      </Badge>
                      {priceValidation.isValid ? (
                        <span className="text-xs text-green-600">Valid</span>
                      ) : (
                        <span className="text-xs text-destructive">Invalid</span>
                      )}
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          </div>
        </form>
      </PageContent>
    </PageContainer>
  )
}