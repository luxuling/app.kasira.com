'use client';

import * as React from 'react';
import Link from 'next/link';
import { productActions } from '@/lib/product-actions';
import { supplierActions } from '@/lib/supplier-actions';
import { routes } from '@/lib/routes';
import { Button } from '@/components/ui/button';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import {
  PageContainer,
  PageHeader,
  PageTitle,
  PageContent,
} from '@/components/ui/page-container';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { ModalSelect } from '@/components/ui/modal-select';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import {
  MoreHorizontal,
  Plus,
  Search,
  Pencil,
  Trash2,
  Eye,
  ChevronLeft,
  ChevronRight,
  Package,
} from 'lucide-react';
import { toast } from 'sonner';
import { useConfirm } from '@/components/ui/confirm-dialog';
import type {
  Product,
  ProductListFilters,
  ProductResponse,
} from '@/types/product';
import type { SupplierOption } from '@/types/supplier';
import { formatCurrency } from '@/lib/utils';
import { decimalToInput } from '@/lib/utils/number-formatter';
import { useDebounce } from '@/hooks/use-debounce';

export default function ProductsView() {
  const { confirm } = useConfirm();
  const [products, setProducts] = React.useState<Product[]>([]);
  const [pagination, setPagination] = React.useState<
    ProductResponse['pagination'] | null
  >(null);
  const [suppliers, setSuppliers] = React.useState<SupplierOption[]>([]);
  const [suppliersLoading, setSuppliersLoading] = React.useState(false);
  const [hasMoreSuppliers, setHasMoreSuppliers] = React.useState(true);
  const [supplierPage, setSupplierPage] = React.useState(1);
  const [loading, setLoading] = React.useState(true);
  const [inputSearch, setInputSearch] = React.useState('');
  const [filters, setFilters] = React.useState<ProductListFilters>({
    search: '',
    supplier_id: '',
    page: 1,
    per_page: 10,
  });
  const [currentPage, setCurrentPage] = React.useState(1);
  const searchDebounce = useDebounce(inputSearch, 800);

  const fetchProducts = React.useCallback(
    async (page?: number) => {
      try {
        setLoading(true);
        const pageNum = page || filters.page || 1;
        const updatedFilters = { ...filters, page: pageNum };

        const {
          data,
          pagination: pagData,
          error,
        } = await productActions.fetchProducts(updatedFilters);

        if (error) throw error;
        setProducts(data || []);
        setPagination(pagData);

        if (page !== undefined) {
          setFilters((prev) => ({ ...prev, page }));
          setCurrentPage(pageNum);
        }
      } catch (error) {
        toast.error('Failed to load products', {
          description: error instanceof Error ? error.message : 'Unknown error',
        });
      } finally {
        setLoading(false);
      }
    },
    [filters]
  );

  const fetchSuppliers = React.useCallback(
    async (page: number = 1, append: boolean = false) => {
      try {
        setSuppliersLoading(true);
        const { data, hasMore } =
          await supplierActions.searchSuppliersForProducts('', page, 10);

        if (append) {
          setSuppliers((prev) => [...prev, ...data]);
        } else {
          setSuppliers(data);
        }

        setHasMoreSuppliers(hasMore);
      } catch (error) {
        console.error('Error fetching suppliers:', error);
      } finally {
        setSuppliersLoading(false);
      }
    },
    []
  );

  const loadMoreSuppliers = React.useCallback(() => {
    if (suppliersLoading || !hasMoreSuppliers) return;
    const nextPage = supplierPage + 1;
    setSupplierPage(nextPage);
    fetchSuppliers(nextPage, true);
  }, [supplierPage, suppliersLoading, hasMoreSuppliers, fetchSuppliers]);

  React.useEffect(() => {
    fetchProducts();
    fetchSuppliers();
  }, [fetchProducts, fetchSuppliers]);

  const handleDelete = async (id: string, productName: string) => {
    const confirmed = await confirm({
      title: 'Delete Product?',
      description: `This will permanently delete "${productName}". This action cannot be undone.`,
      confirmText: 'Delete',
      cancelText: 'Cancel',
      variant: 'destructive',
    });

    if (!confirmed) return;

    try {
      const { error } = await productActions.deleteProduct(id);

      if (error) throw error;

      toast.success('Product deleted', {
        description: `"${productName}" has been permanently deleted.`,
      });

      await fetchProducts(currentPage);

      if (pagination && products.length === 1 && currentPage > 1) {
        await fetchProducts(currentPage - 1);
      }
    } catch (error) {
      console.error(error);
      toast.error('Failed to delete product', {
        description: error instanceof Error ? error.message : 'Unknown error',
      });
    }
  };

  const handleFilterChange = async (
    key: keyof ProductListFilters,
    value: string
  ) => {
    const updatedFilters = { ...filters, [key]: value, page: 1 }; // Reset to page 1 when filters change
    setFilters(updatedFilters);
    setCurrentPage(1);
    await fetchProducts(1);
  };

  React.useEffect(() => {
    setFilters((prev) => ({
      ...prev,
      search: searchDebounce,
      page: 1,
    }));
  }, [searchDebounce]);

  return (
    <PageContainer>
      <PageHeader>
        <PageTitle description="Manage your product catalog and pricing">
          Products
        </PageTitle>
        <Button asChild>
          <Link href={routes.management.products.create}>
            <Plus className="mr-2 h-4 w-4" />
            Add Product
          </Link>
        </Button>
      </PageHeader>

      <PageContent>
        <Card>
          <CardHeader>
            <CardTitle>Product Catalog</CardTitle>
            <CardDescription>
              A list of all products in your inventory system
            </CardDescription>
          </CardHeader>
          <CardContent>
            {/* Filters */}
            <div className="mb-4 space-y-3">
              <div className="flex gap-3">
                <div className="relative">
                  <Search className="text-muted-foreground absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2" />
                  <Input
                    placeholder="Search products..."
                    value={inputSearch}
                    onChange={(e) => setInputSearch(e.target.value)}
                    className="pl-9"
                  />
                </div>
                <ModalSelect
                  value={filters.supplier_id || ''}
                  onValueChange={(value) =>
                    handleFilterChange('supplier_id', value || '')
                  }
                  options={[{ id: '', name: 'All Suppliers' }, ...suppliers]}
                  placeholder="All Suppliers"
                  searchPlaceholder="Search suppliers..."
                  emptyMessage="No suppliers found"
                  loading={suppliersLoading}
                  onLoadMore={loadMoreSuppliers}
                  hasNextPage={hasMoreSuppliers}
                  allowClear={false}
                  triggerClassName="w-fit"
                />
              </div>
            </div>

            {/* Products Table */}
            <div className="rounded-md border">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Name</TableHead>
                    <TableHead>SKU</TableHead>
                    <TableHead>Supplier</TableHead>
                    <TableHead>Buy Price</TableHead>
                    <TableHead>Sell Price</TableHead>
                    <TableHead>Min Stock</TableHead>
                    <TableHead className="w-[70px]"></TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {loading ? (
                    <TableRow>
                      <TableCell colSpan={7} className="text-center">
                        Loading products...
                      </TableCell>
                    </TableRow>
                  ) : products.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={7} className="text-center">
                        {filters.search || filters.supplier_id
                          ? 'No products found matching your filters.'
                          : 'No products yet. Create your first product to get started.'}
                      </TableCell>
                    </TableRow>
                  ) : (
                    products.map((product) => (
                      <TableRow key={product.id}>
                        <TableCell className="font-medium">
                          <div className="flex items-center gap-2">
                            <Package className="text-muted-foreground h-4 w-4" />
                            {product.name}
                          </div>
                        </TableCell>
                        <TableCell>
                          <Badge
                            variant="secondary"
                            className="font-mono text-xs"
                          >
                            {product.sku}
                          </Badge>
                        </TableCell>
                        <TableCell>
                          <div className="flex items-center gap-2">
                            <span>{product.suppliers?.name || 'Unknown'}</span>
                          </div>
                        </TableCell>
                        <TableCell>
                          <div className="flex items-center gap-1 text-sm">
                            {formatCurrency(product.buy_price)}
                          </div>
                        </TableCell>
                        <TableCell>
                          <div className="flex items-center gap-1 text-sm">
                            {formatCurrency(product.sell_price)}
                          </div>
                        </TableCell>
                        <TableCell>
                          <Badge
                            variant={
                              product.min_stock_level > 0
                                ? 'default'
                                : 'secondary'
                            }
                          >
                            {decimalToInput(product.min_stock_level)}
                          </Badge>
                        </TableCell>
                        <TableCell>
                          <DropdownMenu>
                            <DropdownMenuTrigger asChild>
                              <Button variant="ghost" size="icon">
                                <MoreHorizontal className="h-4 w-4" />
                                <span className="sr-only">Open menu</span>
                              </Button>
                            </DropdownMenuTrigger>
                            <DropdownMenuContent align="end">
                              <DropdownMenuLabel>Actions</DropdownMenuLabel>
                              <DropdownMenuSeparator />
                              <DropdownMenuItem asChild>
                                <Link
                                  href={routes.management.products.detail(
                                    product.id
                                  )}
                                >
                                  <Eye className="mr-2 h-4 w-4" />
                                  View
                                </Link>
                              </DropdownMenuItem>
                              <DropdownMenuItem asChild>
                                <Link
                                  href={routes.management.products.edit(
                                    product.id
                                  )}
                                >
                                  <Pencil className="mr-2 h-4 w-4" />
                                  Edit
                                </Link>
                              </DropdownMenuItem>
                              <DropdownMenuSeparator />
                              <DropdownMenuItem
                                className="text-destructive"
                                onClick={() =>
                                  handleDelete(product.id, product.name)
                                }
                              >
                                <Trash2 className="mr-2 h-4 w-4" />
                                Delete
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

            {/* Pagination Controls */}
            {pagination && pagination.total > 0 && (
              <div className="mt-4 flex items-center justify-between">
                <div className="text-muted-foreground text-sm">
                  Showing{' '}
                  {(pagination.currentPage - 1) * pagination.perPage + 1} to{' '}
                  {Math.min(
                    pagination.currentPage * pagination.perPage,
                    pagination.total
                  )}{' '}
                  of {pagination.total} products
                </div>
                <div className="flex items-center gap-2">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => fetchProducts(currentPage - 1)}
                    disabled={!pagination.hasPrevPage}
                  >
                    <ChevronLeft className="mr-1 h-4 w-4" />
                    Previous
                  </Button>
                  <div className="text-sm">
                    Page {pagination.currentPage} of {pagination.totalPages}
                  </div>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => fetchProducts(currentPage + 1)}
                    disabled={!pagination.hasNextPage}
                  >
                    Next
                    <ChevronRight className="ml-1 h-4 w-4" />
                  </Button>
                </div>
              </div>
            )}
          </CardContent>
        </Card>
      </PageContent>
    </PageContainer>
  );
}
