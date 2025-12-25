'use client';

import * as React from 'react';
import { posActions } from '@/lib/pos-actions';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Search, Plus, Package } from 'lucide-react';
import { toast } from 'sonner';
import type { Product, CartItem } from '@/types/pos';
import { useDebounce } from '@/hooks/use-debounce';
import { formatCurrency } from '@/lib/utils';

interface ProductSearchProps {
  onAddToCart: (
    product: Product,
    quantity: number
  ) => { success: boolean; error?: string };
  currentCartItems: CartItem[];
}

export default function ProductSearch({
  onAddToCart,
  currentCartItems,
}: ProductSearchProps) {
  const [searchQuery, setSearchQuery] = React.useState('');
  const [searchResults, setSearchResults] = React.useState<Product[]>([]);
  const [isLoading, setIsLoading] = React.useState(false);

  const debounceQuery = useDebounce(searchQuery, 800);

  const getInitProduct = React.useCallback(async () => {
    try {
      const result = await posActions.getNewestProducts();
      setSearchResults(result);
    } catch {
      toast.error('Error when get products');
    }
  }, []);

  const debouncedSearch = React.useCallback(async () => {
    if (!debounceQuery.trim()) {
      getInitProduct();
      return;
    }

    setIsLoading(true);
    try {
      const result = await posActions.searchProducts(debounceQuery);
      if (result.data) {
        setSearchResults(result.data);
      } else {
        setSearchResults([]);
      }
    } catch (error) {
      console.error('Search error:', error);
      setSearchResults([]);
    } finally {
      setIsLoading(false);
    }
  }, [debounceQuery, getInitProduct]);

  React.useEffect(() => {
    debouncedSearch();
  }, [debouncedSearch]);

  const handleAddToCart = (product: Product) => {
    const result = onAddToCart(product, 1);
    if (!result.success) {
      toast.error(result.error || 'Failed to add item');
    } else {
      toast.success(`${product.name} added to cart`);
    }
  };

  const isInCart = (productId: string) => {
    return currentCartItems.some((item) => item.id === productId);
  };

  return (
    <div className="space-y-4">
      <Card>
        <CardContent className="p-4">
          <div className="space-y-4">
            <div className="relative">
              <Search className="text-muted-foreground absolute top-3 left-3 h-4 w-4" />
              <Input
                placeholder="Search by SKU or product name..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10"
                autoFocus
              />
            </div>
          </div>
        </CardContent>
      </Card>

      {isLoading && (
        <div className="py-4 text-center">
          <p className="text-muted-foreground">Searching...</p>
        </div>
      )}

      {!isLoading && searchQuery && searchResults.length === 0 && (
        <Card>
          <CardContent className="p-8 text-center">
            <Package className="text-muted-foreground mx-auto mb-4 h-12 w-12" />
            <p className="text-muted-foreground">No products found</p>
          </CardContent>
        </Card>
      )}

      {!isLoading && searchResults.length > 0 && (
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          {searchResults.map((product) => (
            <Card
              key={product.id}
              className="transition-shadow hover:shadow-md"
            >
              <CardContent className="p-4">
                <div className="space-y-2">
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <h4 className="line-clamp-1 text-sm font-medium">
                        {product.name}
                      </h4>
                      <p className="text-muted-foreground text-xs">
                        SKU: {product.sku}
                      </p>
                    </div>
                    <Badge
                      variant={
                        product.current_stock > 5 ? 'default' : 'destructive'
                      }
                      className="text-xs"
                    >
                      {product.current_stock} in stock
                    </Badge>
                  </div>

                  <div className="flex items-center justify-between">
                    <span className="text-sm font-semibold">
                      {formatCurrency(product.sell_price)}
                    </span>
                    <Button
                      size="sm"
                      onClick={() => handleAddToCart(product)}
                      className='cursor-pointer'
                      disabled={
                        isInCart(product.id) || product.current_stock === 0
                      }
                    >
                      {isInCart(product.id) ? (
                        'In Cart'
                      ) : (
                        <>
                          <Plus className="mr-1 h-3 w-3" />
                          Add
                        </>
                      )}
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
