'use client'

import * as React from 'react'
import Link from 'next/link'
import { productActions } from '@/lib/product-actions'
import { routes } from '@/lib/routes'
import { Button } from '@/components/ui/button'
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'
import { PageContainer, PageHeader, PageTitle, PageContent } from '@/components/ui/page-container'
import { Badge } from '@/components/ui/badge'
import { Separator } from '@/components/ui/separator'
import {
  ArrowLeft,
  Edit,
  Package,
  DollarSign,
  AlertTriangle,
  Building,
  Calendar,
  FileText,
  BarChart3
} from 'lucide-react'
import { formatCurrency, formatDateTime } from '@/lib/utils'
import { toast } from 'sonner'
import type { Product } from '@/types/product'

export default function ProductDetailView({ productId }: { productId: string }) {
  const [product, setProduct] = React.useState<Product | null>(null)
  const [loading, setLoading] = React.useState(true)

  const fetchProduct = React.useCallback(async () => {
    try {
      setLoading(true)
      const { data, error } = await productActions.fetchProduct(productId)

      if (error) throw error
      setProduct(data)
    } catch (error) {
      console.error('Error fetching product:', error)
      toast.error('Failed to load product', {
        description: error instanceof Error ? error.message : 'Unknown error',
      })
    } finally {
      setLoading(false)
    }
  }, [productId])

  React.useEffect(() => {
    fetchProduct()
  }, [fetchProduct])

  if (loading) {
    return (
      <PageContainer>
        <PageHeader>
          <div className="flex items-center gap-4">
            <Button variant="ghost" size="icon" asChild>
              <Link href={routes.management.products.list}>
                <ArrowLeft className="h-4 w-4" />
              </Link>
            </Button>
            <div className="flex-1">
              <PageTitle description="Loading product details...">
                Detail Product
              </PageTitle>
            </div>
          </div>
        </PageHeader>
        <PageContent>
          <div className="flex items-center justify-center py-12">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
          </div>
        </PageContent>
      </PageContainer>
    )
  }

  if (!product) {
    return (
      <PageContainer>
        <PageHeader>
          <div className="flex items-center gap-4">
            <Button variant="ghost" size="icon" asChild>
              <Link href={routes.management.products.list}>
                <ArrowLeft className="h-4 w-4" />
              </Link>
            </Button>
            <div className="flex-1">
              <PageTitle description="Product not found">
                Detail Product
              </PageTitle>
            </div>
          </div>
        </PageHeader>
        <PageContent>
          <Card>
            <CardContent className="pt-6">
              <div className="text-center">
                <p className="text-muted-foreground mb-4">
                  The product you&apos;re looking for doesn&apos;t exist or has been deleted.
                </p>
                <Button asChild>
                  <Link href={routes.management.products.list}>
                    Back to Products
                  </Link>
                </Button>
              </div>
            </CardContent>
          </Card>
        </PageContent>
      </PageContainer>
    )
  }


  // Calculate profit margin
  const profitMargin = product.buy_price > 0
    ? ((product.sell_price - product.buy_price) / product.buy_price * 100).toFixed(1)
    : '0'

  return (
    <PageContainer>
      <PageHeader>
        <div className="flex items-center gap-4">
          <Button variant="ghost" size="icon" asChild>
            <Link href={routes.management.products.list}>
              <ArrowLeft className="h-4 w-4" />
            </Link>
          </Button>
          <div className="flex-1">
            <PageTitle description="View detailed information about this product">
              Detail Product
            </PageTitle>
          </div>
        </div>
      </PageHeader>

      <PageContent>
        <div className="grid gap-6 lg:grid-cols-3">
          {/* Main Information */}
          <div className="lg:col-span-2 space-y-6">
            <Card>
              <CardHeader>
                <div className="flex items-center gap-3">
                  <div className="p-2 bg-primary/10 rounded-lg">
                    <Package className="h-5 w-5 text-primary" />
                  </div>
                  <div>
                    <CardTitle className="text-lg">{product.name}</CardTitle>
                    <CardDescription>Product Information</CardDescription>
                  </div>
                </div>
              </CardHeader>
              <CardContent className="space-y-6">
                {/* SKU */}
                <div className="flex items-start gap-3">
                  <Badge variant="secondary" className="font-mono text-xs mt-0.5">
                    {product.sku}
                  </Badge>
                  <div>
                    <p className="font-medium text-sm">SKU</p>
                    <p className="text-sm text-muted-foreground">Stock Keeping Unit</p>
                  </div>
                </div>

                {/* Supplier */}
                <div className="flex items-start gap-3">
                  <Building className="h-4 w-4 text-muted-foreground mt-0.5" />
                  <div>
                    <p className="font-medium text-sm">Supplier</p>
                    <p className="text-sm text-muted-foreground">{product.suppliers?.name || 'Unknown'}</p>
                    {product.suppliers?.contact_person && (
                      <p className="text-xs text-muted-foreground">
                        Contact: {product.suppliers.contact_person}
                      </p>
                    )}
                  </div>
                </div>

                {/* Description */}
                {product.description && (
                  <>
                    <Separator />
                    <div className="flex items-start gap-3">
                      <FileText className="h-4 w-4 text-muted-foreground mt-0.5" />
                      <div>
                        <p className="font-medium text-sm">Description</p>
                        <p className="text-sm text-muted-foreground whitespace-pre-wrap">
                          {product.description}
                        </p>
                      </div>
                    </div>
                  </>
                )}
              </CardContent>
            </Card>

            {/* Pricing Information */}
            <Card>
              <CardHeader>
                <div className="flex items-center gap-3">
                  <div className="p-2 bg-green-100 rounded-lg">
                    <DollarSign className="h-5 w-5 text-green-600" />
                  </div>
                  <div>
                    <CardTitle className="text-lg">Pricing Information</CardTitle>
                    <CardDescription>Cost and selling prices</CardDescription>
                  </div>
                </div>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="grid gap-4 sm:grid-cols-2">
                  {/* Buy Price */}
                  <div className="space-y-2">
                    <p className="font-medium text-sm">Buy Price</p>
                    <div className="flex items-center gap-2">
                      <span className="text-lg font-semibold">
                        {formatCurrency(product.buy_price)}
                      </span>
                    </div>
                    <p className="text-xs text-muted-foreground">
                      Cost per unit
                    </p>
                  </div>

                  {/* Sell Price */}
                  <div className="space-y-2">
                    <p className="font-medium text-sm">Sell Price</p>
                    <div className="flex items-center gap-2">
                      <span className="text-lg font-semibold text-green-600">
                        {formatCurrency(product.sell_price)}
                      </span>
                    </div>
                    <p className="text-xs text-muted-foreground">
                      Selling price per unit
                    </p>
                  </div>
                </div>

                <Separator />

                {/* Profit Margin */}
                <div className="flex items-center justify-between">
                  <div>
                    <p className="font-medium text-sm">Profit Margin</p>
                    <p className="text-xs text-muted-foreground">
                      {formatCurrency(product.sell_price - product.buy_price)} per unit
                    </p>
                  </div>
                  <div className="text-right">
                    <Badge variant={parseFloat(profitMargin) > 0 ? 'default' : 'secondary'}>
                      {profitMargin}%
                    </Badge>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Stock Settings */}
            <Card>
              <CardHeader>
                <div className="flex items-center gap-3">
                  <div className="p-2 bg-orange-100 rounded-lg">
                    <AlertTriangle className="h-5 w-5 text-orange-600" />
                  </div>
                  <div>
                    <CardTitle className="text-lg">Stock Settings</CardTitle>
                    <CardDescription>Inventory management settings</CardDescription>
                  </div>
                </div>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="font-medium text-sm">Minimum Stock Level</p>
                    <p className="text-xs text-muted-foreground">
                      Alert when stock falls below this level
                    </p>
                  </div>
                  <Badge variant={product.min_stock_level > 0 ? 'default' : 'secondary'}>
                    {product.min_stock_level} units
                  </Badge>
                </div>

                <div className="bg-muted/50 rounded-lg p-3">
                  <p className="text-sm text-muted-foreground">
                    <strong>Note:</strong> Stock management and adjustments are handled in the
                    <Link href={routes.management.inventory.list} className="text-primary hover:underline ml-1">
                      Inventory section
                    </Link>.
                  </p>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            {/* Actions Card */}
            <Card>
              <CardHeader>
                <CardTitle>Actions</CardTitle>
                <CardDescription>
                  Quick actions for this product
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-3">
                <Button className="w-full" asChild>
                  <Link href={routes.management.products.edit(product.id)}>
                    <Edit className="mr-2 h-4 w-4" />
                    Edit Product
                  </Link>
                </Button>
                <Button variant="outline" className="w-full" asChild>
                  <Link href={routes.management.inventory.list}>
                    <BarChart3 className="mr-2 h-4 w-4" />
                    View Inventory
                  </Link>
                </Button>
                <Button variant="outline" className="w-full" asChild>
                  <Link href={routes.management.products.list}>
                    <ArrowLeft className="h-4 w-4" />
                    Back to Products
                  </Link>
                </Button>
              </CardContent>
            </Card>

            {/* Details Card */}
            <Card>
              <CardHeader>
                <CardTitle>Details</CardTitle>
                <CardDescription>
                  Additional information
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-center gap-3">
                  <Calendar className="h-4 w-4 text-muted-foreground" />
                  <div>
                    <p className="font-medium text-sm">Created</p>
                    <p className="text-sm text-muted-foreground">
                      {formatDateTime(product.created_at)}
                    </p>
                  </div>
                </div>

                {product.updated_at && product.updated_at !== product.created_at && (
                  <div className="flex items-center gap-3">
                    <Calendar className="h-4 w-4 text-muted-foreground" />
                    <div>
                      <p className="font-medium text-sm">Last Updated</p>
                      <p className="text-sm text-muted-foreground">
                        {formatDateTime(product.updated_at)}
                      </p>
                    </div>
                  </div>
                )}

                <Separator />

                <div className="space-y-2">
                  <p className="font-medium text-sm">Product ID</p>
                  <Badge variant="secondary" className="text-xs">
                    {product.id}
                  </Badge>
                </div>
              </CardContent>
            </Card>

            {/* Quick Stats */}
            <Card>
              <CardHeader>
                <CardTitle>Quick Stats</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div className="text-center">
                    <p className="text-2xl font-bold text-green-600">
                      {profitMargin}%
                    </p>
                    <p className="text-xs text-muted-foreground">Profit Margin</p>
                  </div>
                  <div className="text-center">
                    <p className="text-2xl font-bold">
                      {product.min_stock_level}
                    </p>
                    <p className="text-xs text-muted-foreground">Min Stock</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </PageContent>
    </PageContainer>
  )
}
