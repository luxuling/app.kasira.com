import React, { useState, useEffect, useCallback } from 'react';
import { useInView } from 'react-intersection-observer';
import { Search, Loader2, Package, X } from 'lucide-react';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import { inventoryActions } from '@/lib/inventory-actions';
import { Product } from '@/types/product';
import { Button } from '../ui/button';
import { Input } from '../ui/input';
import { Card, CardContent } from '../ui/card';
import { cn, formatCurrency } from '@/lib/utils';
import { Badge } from '../ui/badge';
import { useDebounce } from '@/hooks/use-debounce';

interface ProductSelectDialogProps {
  onSelect: (product: Product) => void;
  trigger?: React.ReactNode;
  selectedProduct?: Product | null;
  className?: string;
  onClear?: () => void;
}

export const ProductSelectDialog: React.FC<ProductSelectDialogProps> = ({
  onSelect,
  trigger,
  selectedProduct,
  className,
  onClear,
}) => {
  const [open, setOpen] = useState(false);
  const [products, setProducts] = useState<Product[]>([]);
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(true);
  const [loading, setLoading] = useState(false);
  const [initialLoading, setInitialLoading] = useState(false);

  const { ref: loadMoreRef, inView } = useInView({
    threshold: 0,
    triggerOnce: false,
  });

  const debounceSearch = useDebounce(search, 800);

  const fetchProducts = useCallback(
    async (pageNum: number, searchTerm: string, reset: boolean = false) => {
      if (loading) return;

      setLoading(true);
      if (reset) setInitialLoading(true);

      try {
        const response = await inventoryActions.fetchInventory({
          search: searchTerm,
          page: pageNum,
          per_page: 10,
          stock_status: 'all',
        });

        if (response.data && response.pagination) {
          if (reset) {
            setProducts(response.data);
          } else {
            setProducts((prev) => [...prev, ...(response.data || [])]);
          }
          setHasMore(response.pagination.hasNextPage);
        }
      } catch (error) {
        console.error('Error fetching products:', error);
      } finally {
        setLoading(false);
        setInitialLoading(false);
      }
    },
    [loading]
  );

  // Load more when scrolling into view
  useEffect(() => {
    if (inView && hasMore && !loading && open) {
      setPage((prev) => prev + 1);
      fetchProducts(page + 1, debounceSearch);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [inView, hasMore, loading, open]);

  useEffect(() => {
    if (!open) return;
    setPage(1);
    setProducts([]);
    fetchProducts(1, debounceSearch, true);

    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [debounceSearch, open]);

  useEffect(() => {
    if (open && products.length === 0) {
      fetchProducts(1, '', true);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);

  const handleOpenChange = (newOpen: boolean) => {
    setOpen(newOpen);
    if (!newOpen) {
      setSearch('');
      setPage(1);
      setProducts([]);
      setHasMore(true);
    }
  };

  const handleSelectProduct = (product: Product) => {
    onSelect(product);
    setOpen(false);
  };

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <div className="flex gap-3">
        <DialogTrigger asChild>
          {trigger || (
            <Button
              variant="outline"
              className={cn('w-auto flex-1 justify-between', className)}
            >
              {selectedProduct?.name || 'Select Product'}
            </Button>
          )}
        </DialogTrigger>

        {onClear && selectedProduct && (
          <Button onClick={onClear} type="button" className="shrink-0">
            <X />
          </Button>
        )}
      </div>
      <DialogContent className="flex max-h-[80vh] max-w-2xl flex-col">
        <DialogHeader>
          <DialogTitle>Select Product</DialogTitle>
        </DialogHeader>

        {/* Search Input */}
        <div className="relative mb-4">
          <Search className="text-muted-foreground absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2" />
          <Input
            type="text"
            placeholder="Search products by name or SKU..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-9"
          />
        </div>

        {/* Products List */}
        <div className="min-h-[300px] flex-1 space-y-2 overflow-y-auto px-2">
          {initialLoading ? (
            <div className="flex h-40 items-center justify-center">
              <Loader2 className="text-accent h-8 w-8 animate-spin" />
            </div>
          ) : products.length === 0 ? (
            <div className="flex h-40 flex-col items-center justify-center text-gray-500">
              <Package className="mb-2 h-12 w-12 text-gray-400" />
              <p>No products found</p>
            </div>
          ) : (
            <>
              {products.map((product) => (
                <Card
                  key={product.id}
                  onClick={() => handleSelectProduct(product)}
                >
                  <CardContent className="flex cursor-pointer items-start justify-between">
                    <div className="flex-1">
                      <h3 className="font-semibold text-gray-900">
                        {product.name}
                      </h3>
                      <p className="mt-1 text-sm text-gray-500">
                        SKU: {product.sku}
                      </p>
                      <p className="mt-2 text-xs text-gray-500">
                        Supplier: {product.suppliers?.name || 'N/A'}
                      </p>
                      {selectedProduct?.id === product.id && (
                        <Badge className="mt-2">Selected</Badge>
                      )}
                    </div>
                    <div className="ml-4 text-right">
                      <p className="font-semibold text-gray-900">
                        {formatCurrency(product.buy_price)}
                      </p>
                      <p
                        className={`mt-1 text-sm ${
                          product.current_stock > 0
                            ? 'text-accent'
                            : 'text-destructive'
                        }`}
                      >
                        Stock: {product.current_stock}
                      </p>
                    </div>
                  </CardContent>
                </Card>
              ))}

              {hasMore && (
                <div ref={loadMoreRef} className="flex justify-center py-4">
                  {loading && (
                    <Loader2 className="text-accent h-6 w-6 animate-spin" />
                  )}
                </div>
              )}

              {!hasMore && products.length > 0 && (
                <p className="py-4 text-center text-sm text-gray-500">
                  No more products to load
                </p>
              )}
            </>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
};
