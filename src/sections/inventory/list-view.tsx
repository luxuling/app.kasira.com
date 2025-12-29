'use client'

import * as React from 'react'
import Link from 'next/link'
import { inventoryActions } from '@/lib/inventory-actions'
import { supplierActions } from '@/lib/supplier-actions'
import { routes } from '@/lib/routes'
import { Button } from '@/components/ui/button'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import { PageContainer, PageHeader, PageTitle, PageContent } from '@/components/ui/page-container'
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'
import { ModalSelect } from '@/components/ui/modal-select'
import {
  MoreHorizontal,
  Plus,
  Search,
  ChevronLeft,
  ChevronRight,
  Package,
  Eye,
  AlertTriangle,
  XCircle,
} from 'lucide-react'
import { toast } from 'sonner'
import type { 
  InventoryListFilters, 
  InventoryResponse 
} from '@/types/inventory'
import type { Product } from '@/types/product'
import type { SupplierOption } from '@/types/supplier'
import { decimalToInput } from '@/lib/utils/number-formatter'
import { useDebounce } from '@/hooks/use-debounce'

export default function InventoryListView() {
  const [products, setProducts] = React.useState<Product[]>([])
  const [pagination, setPagination] = React.useState<InventoryResponse['pagination'] | null>(null)
  const [suppliers, setSuppliers] = React.useState<SupplierOption[]>([])
  const [suppliersLoading, setSuppliersLoading] = React.useState(false)
  const [hasMoreSuppliers, setHasMoreSuppliers] = React.useState(true)
  const [supplierPage, setSupplierPage] = React.useState(1)
  const [loading, setLoading] = React.useState(true)
  const [inputSearch, setInputSearch] = React.useState('')
  const [filters, setFilters] = React.useState<InventoryListFilters>({
    search: '',
    stock_status: 'all',
    supplier_id: '',
    page: 1,
    per_page: 10
  })
  const [currentPage, setCurrentPage] = React.useState(1)
  const searchDebounce = useDebounce(inputSearch, 800)

  const fetchInventory = React.useCallback(async (page?: number) => {
    try {
      setLoading(true)
      const pageNum = page || filters.page || 1
      const updatedFilters = { ...filters, page: pageNum }
      
      const { data, pagination: pagData, error } = await inventoryActions.fetchInventory(updatedFilters)

      if (error) throw error
      setProducts(data || [])
      setPagination(pagData)
      
      if (page !== undefined) {
        setFilters(prev => ({ ...prev, page }))
        setCurrentPage(pageNum)
      }
    } catch (error) {
      toast.error('Failed to load inventory', {
        description: error instanceof Error ? error.message : 'Unknown error',
      })
    } finally {
      setLoading(false)
    }
  }, [filters])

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

  const loadMoreSuppliers = React.useCallback(() => {
    if (suppliersLoading || !hasMoreSuppliers) return
    const nextPage = supplierPage + 1
    setSupplierPage(nextPage)
    fetchSuppliers(nextPage, true)
  }, [supplierPage, suppliersLoading, hasMoreSuppliers, fetchSuppliers])

  React.useEffect(() => {
    fetchInventory()
    fetchSuppliers()
  }, [fetchInventory, fetchSuppliers])

  const handleFilterChange = async (key: keyof InventoryListFilters, value: string) => {
    const updatedFilters = { ...filters, [key]: value, page: 1 }
    setFilters(updatedFilters)
    setCurrentPage(1)
    await fetchInventory(1)
  }

  const getStockBadge = (product: Product) => {
    const stock = product.current_stock || 0
    const minStock = product.min_stock_level || 0
    
    if (stock === 0) {
      return (
        <Badge variant="destructive" className="gap-1">
          <XCircle className="h-3 w-3" />
          Out of Stock
        </Badge>
      )
    }
    
    if (stock < minStock) {
      return (
        <Badge variant="secondary" className="gap-1">
          <AlertTriangle className="h-3 w-3" />
          Low Stock
        </Badge>
      )
    }
    
    return (
      <Badge variant="default" className="gap-1">
        In Stock
      </Badge>
    )
  }

  const getStockText = (product: Product) => {
    const stock = product.current_stock || 0
    const minStock = product.min_stock_level || 0
    
    if (stock === 0) return 'Out of Stock'
    if (stock < minStock) return `${stock} (Low)`
    return decimalToInput(stock) 
  }

  React.useEffect(() => {
    setFilters((prev) => ({
      ...prev,
      search: searchDebounce,
      page: 1,
    }))
  }, [searchDebounce])

  return (
    <PageContainer>
      <PageHeader>
        <PageTitle description="Manage stock levels and track inventory movements">
          Inventory
        </PageTitle>
        <Button asChild>
          <Link href={routes.management.inventory.adjustment}>
            <Plus className="mr-2 h-4 w-4" />
            Stock Adjustment
          </Link>
        </Button>
      </PageHeader>

      <PageContent>
        <Card>
          <CardHeader>
            <CardTitle>Product Inventory</CardTitle>
            <CardDescription>
              Current stock levels and status for all products
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="mb-4 space-y-3">
              <div className="flex gap-3">
                <div className="relative flex-1">
                  <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                  <Input 
                    placeholder="Search products..." 
value={inputSearch} onChange={(e) =>
                    setInputSearch(e.target.value)}
                    className="pl-9"
                  />
                </div>
                <ModalSelect
                  value={filters.stock_status || 'all'} 
                  onValueChange={(value) => handleFilterChange('stock_status', value || 'all')}
                  options={[
                    { id: 'all', name: 'All Stock Status' },
                    { id: 'normal', name: 'Normal Stock' },
                    { id: 'low', name: 'Low Stock' },
                    { id: 'out', name: 'Out of Stock' }
                  ]}
                  placeholder="All Stock Status"
                  allowClear={false}
                  triggerClassName='w-fit'
                />
                <ModalSelect
                  value={filters.supplier_id || ''} 
                  onValueChange={(value) => handleFilterChange('supplier_id', value || '')}
                  options={[
                    { id: '', name: 'All Suppliers' },
                    ...suppliers
                  ]}
                  placeholder="All Suppliers"
                  searchPlaceholder="Search suppliers..."
                  emptyMessage="No suppliers found"
                  loading={suppliersLoading}
                  onLoadMore={loadMoreSuppliers}
                  hasNextPage={hasMoreSuppliers}
                  allowClear={false}
                  triggerClassName='w-fit'
                />
              </div>
            </div>

            <div className="rounded-md border">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Name</TableHead>
                    <TableHead>SKU</TableHead>
                    <TableHead>Supplier</TableHead>
                    <TableHead>Current Stock</TableHead>
                    <TableHead>Min Stock</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead className="w-[70px]"></TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {loading ? (
                    <TableRow>
                      <TableCell colSpan={7} className="text-center">
                        Loading inventory...
                      </TableCell>
                    </TableRow>
                  ) : products.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={7} className="text-center">
                        {filters.search || filters.stock_status !== 'all' || filters.supplier_id
                          ? 'No products found matching your filters.'
                          : 'No products yet. Create your first product to see inventory.'}
                      </TableCell>
                    </TableRow>
                  ) : (
                    products.map((product) => (
                      <TableRow key={product.id}>
                        <TableCell className="font-medium">
                          <div className="flex items-center gap-2">
                            <Package className="h-4 w-4 text-muted-foreground" />
                            {product.name}
                          </div>
                        </TableCell>
                        <TableCell>
                          <Badge variant="secondary" className="font-mono text-xs">
                            {product.sku}
                          </Badge>
                        </TableCell>
                        <TableCell>
                          <div className="flex items-center gap-2">
                            <span>{product.suppliers?.name || 'Unknown'}</span>
                          </div>
                        </TableCell>
                        <TableCell>
                          <div className="flex items-center gap-1 text-sm font-medium">
                            {getStockText(product)}
                          </div>
                        </TableCell>
                        <TableCell>
                          <div className="flex items-center gap-1 text-sm">
                            {decimalToInput(product.min_stock_level)}
                          </div>
                        </TableCell>
                        <TableCell>
                          {getStockBadge(product)}
                        </TableCell>
                        <TableCell>
                          <DropdownMenu>
                            <DropdownMenuTrigger asChild>
                              <Button variant="ghost" size="icon">
                                <MoreHorizontal className="h-4 w-4" />
                              </Button>
                            </DropdownMenuTrigger>
                            <DropdownMenuContent align="end">
                              <DropdownMenuLabel>Actions</DropdownMenuLabel>
                              <DropdownMenuSeparator />
                              <DropdownMenuItem asChild>
                                <Link href={routes.management.inventory.history(product.id)}>
                                  <Eye className="mr-2 h-4 w-4" />
                                  View History
                                </Link>
                              </DropdownMenuItem>
                            </DropdownMenuContent>
                          </DropdownMenu>
                        </TableCell>
                      </TableRow>
                    ))
                  )}
                </TableBody>
              </Table>
            </div>

            {pagination && pagination.total > 0 && (
              <div className="flex items-center justify-between mt-4">
                <div className="text-sm text-muted-foreground">
                  Showing {((pagination.currentPage - 1) * pagination.perPage) + 1} to{' '}
                  {Math.min(pagination.currentPage * pagination.perPage, pagination.total)} of{' '}
                  {pagination.total} products
                </div>
                <div className="flex items-center gap-2">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => fetchInventory(currentPage - 1)}
                    disabled={!pagination.hasPrevPage}
                  >
                    <ChevronLeft className="h-4 w-4 mr-1" />
                    Previous
                  </Button>
                  <div className="text-sm">
                    Page {pagination.currentPage} of {pagination.totalPages}
                  </div>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => fetchInventory(currentPage + 1)}
                    disabled={!pagination.hasNextPage}
                  >
                    Next
                    <ChevronRight className="h-4 w-4 ml-1" />
                  </Button>
                </div>
              </div>
            )}
          </CardContent>
        </Card>
      </PageContent>
    </PageContainer>
  )
}
