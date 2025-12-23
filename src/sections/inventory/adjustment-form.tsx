'use client';

import * as React from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { inventoryActions } from '@/lib/inventory-actions';
import { routes } from '@/lib/routes';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { ModalSelect } from '@/components/ui/modal-select';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import {
  PageContainer,
  PageHeader,
  PageTitle,
  PageContent,
} from '@/components/ui/page-container';
import { Badge } from '@/components/ui/badge';
import { ArrowLeft, Loader2, Package } from 'lucide-react';
import { toast } from 'sonner';
import { useConfirm } from '@/components/ui/confirm-dialog';
import type { StockAdjustmentForm } from '@/types/inventory';
import type { Product } from '@/types/product';
import {
  decimalInputToNumber,
  inputToDecimal,
} from '@/lib/utils/number-formatter';

export default function StockAdjustmentForm() {
  const router = useRouter();
  const { confirm } = useConfirm();

  const [isSubmitting, setIsSubmitting] = React.useState(false);
  const [productLoading, setProductLoading] = React.useState(false);
  const [hasMoreProducts, setHasMoreProducts] = React.useState(true);
  const [productPage, setProductPage] = React.useState(1);
  const [products, setProducts] = React.useState<Product[]>([]);
  const [formData, setFormData] = React.useState<StockAdjustmentForm>({
    product_id: '',
    adjustment_type: 'in',
    quantity: '0',
    reason: '',
    notes: '',
  });
  const [selectedProduct, setSelectedProduct] = React.useState<Product | null>(
    null
  );

  const fetchProducts = React.useCallback(
    async (page: number = 1, append: boolean = false) => {
      try {
        setProductLoading(true);
        const { data, pagination } = await inventoryActions.fetchInventory({
          stock_status: 'all',
          page: page,
          per_page: 0,
        });
        if (data && pagination) {
          if (append) {
            setProducts((prev) => [...prev, ...data]);
          } else {
            setProducts(data);
          }

          setHasMoreProducts(pagination.hasNextPage);
        }
      } catch (error) {
        console.error('Error fetching products:', error);
      } finally {
        setProductLoading(false);
      }
    },
    []
  );

  const loadMoreProducts = React.useCallback(() => {
    if (productLoading || !hasMoreProducts) return;
    const nextPage = productPage + 1;
    setProductPage(nextPage);
    fetchProducts(nextPage, true);
  }, [productPage, productLoading, hasMoreProducts, fetchProducts]);

  const fetchSelectedProduct = React.useCallback(async (productId: string) => {
    if (!productId) {
      setSelectedProduct(null);
      return;
    }

    try {
      const supabase = (await import('@/lib/supabase/client')).createClient();
      const { data } = await supabase
        .from('products')
        .select(
          `
          *,
          suppliers (
            id,
            name
          )
        `
        )
        .eq('id', productId)
        .single();

      setSelectedProduct(data);
    } catch (error) {
      console.error('Error fetching product:', error);
    }
  }, []);

  React.useEffect(() => {
    fetchProducts();
  }, [fetchProducts]);

  React.useEffect(() => {
    if (formData.product_id) {
      fetchSelectedProduct(formData.product_id);
    }
  }, [formData.product_id, fetchSelectedProduct]);

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => {
    const { name, value } = e.target;
    if (name === 'quantity') {
      const numValue = inputToDecimal(value);
      setFormData((prev) => ({ ...prev, [name]: numValue }));
    } else {
      setFormData((prev) => ({ ...prev, [name]: value }));
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!formData.product_id.trim()) {
      toast.error('Validation Error', {
        description: 'Product is required',
      });
      return;
    }

    if (decimalInputToNumber(formData.quantity) <= 0) {
      toast.error('Validation Error', {
        description: 'Quantity must be greater than 0',
      });
      return;
    }

    if (!formData.reason.trim()) {
      toast.error('Validation Error', {
        description: 'Reason is required',
      });
      return;
    }

    const confirmed = await confirm({
      title: `Confirm Stock ${formData.adjustment_type === 'in' ? 'In' : 'Out'}?`,
      description: `This action will adjust stock for: ${selectedProduct?.name || 'Unknown Product'}.
        
Current Stock: ${selectedProduct?.current_stock}
New Stock: ${
        formData.adjustment_type === 'in'
          ? (selectedProduct?.current_stock || 0) +
            decimalInputToNumber(formData.quantity)
          : Math.max(
              0,
              (selectedProduct?.current_stock || 0) -
                decimalInputToNumber(formData.quantity)
            )
      }

⚠️ This action cannot be undone and will create a permanent record.`,
      confirmText: `Confirm ${formData.adjustment_type === 'in' ? 'Stock In' : 'Stock Out'}`,
      cancelText: 'Cancel',
      variant: 'default',
    });

    if (!confirmed) return;

    try {
      setIsSubmitting(true);
      const { error } = await inventoryActions.createStockAdjustment(formData);

      if (error) throw error;

      toast.success('Stock adjustment created', {
        description: `${formData.adjustment_type === 'in' ? 'Stock In' : 'Stock Out'} adjustment has been recorded.`,
      });

      router.push(routes.inventory.list);
    } catch (error) {
      toast.error('Failed to create adjustment', {
        description: error instanceof Error ? error.message : 'Unknown error',
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const getNewStock = () => {
    if (!selectedProduct) return 0;
    const current = selectedProduct.current_stock || 0;
    return formData.adjustment_type === 'in'
      ? current + decimalInputToNumber(formData.quantity)
      : Math.max(0, current - decimalInputToNumber(formData.quantity));
  };

  const getStockStatus = () => {
    if (!selectedProduct) return null;
    const newStock = getNewStock();
    const minStock = selectedProduct.min_stock_level || 0;

    if (newStock === 0) {
      return <Badge variant="destructive">Out of Stock</Badge>;
    }
    if (newStock < minStock) {
      return <Badge variant="secondary">Low Stock</Badge>;
    }
    return <Badge variant="default">In Stock</Badge>;
  };

  return (
    <PageContainer>
      <PageHeader>
        <div className="flex items-center gap-4">
          <Button variant="ghost" size="icon" asChild>
            <Link href={routes.inventory.list}>
              <ArrowLeft className="h-4 w-4" />
            </Link>
          </Button>
          <PageTitle description="Record stock movements and adjustments">
            Stock Adjustment
          </PageTitle>
        </div>
      </PageHeader>

      <PageContent>
        <form onSubmit={handleSubmit}>
          <div className="grid gap-6 lg:grid-cols-3">
            <div className="space-y-6 lg:col-span-2">
              <Card>
                <CardHeader>
                  <CardTitle>Adjustment Details</CardTitle>
                  <CardDescription>
                    Enter the stock adjustment information below
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="product_id">
                      Product <span className="text-destructive">*</span>
                    </Label>
                    <ModalSelect
                      value={formData.product_id}
                      onValueChange={(value) =>
                        setFormData((prev) => ({ ...prev, product_id: value }))
                      }
                      options={products.map((product) => ({
                        id: product.id,
                        name: `${product.name} (${product.sku})`,
                      }))}
                      placeholder="Select a product"
                      searchPlaceholder="Search products..."
                      emptyMessage="No products found"
                      loading={productLoading}
                      onLoadMore={loadMoreProducts}
                      hasNextPage={hasMoreProducts}
                      disabled={isSubmitting}
                    />
                    {selectedProduct && (
                      <div className="bg-muted mt-2 rounded p-2 text-sm">
                        <div className="flex items-center gap-2">
                          <Package className="h-4 w-4" />
                          <span className="font-medium">
                            {selectedProduct.name}
                          </span>
                        </div>
                        <div className="text-muted-foreground">
                          Current Stock: {selectedProduct.current_stock || 0} |
                          Min Stock: {selectedProduct.min_stock_level}
                        </div>
                      </div>
                    )}
                  </div>

                  <div className="space-y-2">
                    <Label>
                      Adjustment Type{' '}
                      <span className="text-destructive">*</span>
                    </Label>
                    <ModalSelect
                      value={formData.adjustment_type}
                      onValueChange={(value) =>
                        setFormData((prev) => ({
                          ...prev,
                          adjustment_type: value as 'in' | 'out',
                        }))
                      }
                      options={[
                        { id: 'in', name: 'Stock In' },
                        { id: 'out', name: 'Stock Out' },
                      ]}
                      placeholder="Select adjustment type"
                      disabled={isSubmitting}
                      allowClear={false}
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="quantity">
                      Quantity <span className="text-destructive">*</span>
                    </Label>
                    <Input
                      id="quantity"
                      name="quantity"
                      placeholder="Enter quantity"
                      value={formData.quantity}
                      onChange={handleChange}
                      required
                      disabled={isSubmitting}
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="reason">
                      Reason <span className="text-destructive">*</span>
                    </Label>
                    <Input
                      id="reason"
                      name="reason"
                      placeholder="Enter reason for adjustment"
                      value={formData.reason}
                      onChange={handleChange}
                      required
                      disabled={isSubmitting}
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="notes">Notes</Label>
                    <Textarea
                      id="notes"
                      name="notes"
                      placeholder="Additional notes (optional)"
                      value={formData.notes}
                      onChange={handleChange}
                      disabled={isSubmitting}
                      rows={3}
                    />
                  </div>
                </CardContent>
              </Card>

              {selectedProduct && (
                <Card>
                  <CardHeader>
                    <CardTitle>Impact Preview</CardTitle>
                    <CardDescription>
                      Review the stock adjustment impact before confirming
                    </CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="grid gap-4 md:grid-cols-2">
                      <div>
                        <p className="text-muted-foreground text-sm">
                          Current Stock
                        </p>
                        <p className="text-2xl font-bold">
                          {selectedProduct.current_stock || 0}
                        </p>
                      </div>
                      <div>
                        <p className="text-muted-foreground text-sm">
                          New Stock
                        </p>
                        <p className="text-2xl font-bold">{getNewStock()}</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="text-muted-foreground text-sm">
                        Stock Status:
                      </span>
                      {getStockStatus()}
                    </div>
                    <div className="rounded border border-yellow-200 bg-yellow-50 p-3 text-sm text-yellow-800">
                      <p>
                        ⚠️ This adjustment will create a permanent record that
                        cannot be deleted or modified.
                      </p>
                    </div>
                  </CardContent>
                </Card>
              )}
            </div>

            <div className="space-y-6">
              <Card>
                <CardHeader>
                  <CardTitle>Actions</CardTitle>
                  <CardDescription>
                    Confirm or cancel your adjustment
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <Button
                    type="submit"
                    className="w-full"
                    disabled={isSubmitting}
                  >
                    {isSubmitting ? (
                      <>
                        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                        Creating Adjustment...
                      </>
                    ) : (
                      `Create ${formData.adjustment_type === 'in' ? 'Stock In' : 'Stock Out'}`
                    )}
                  </Button>
                  <Button
                    type="button"
                    variant="outline"
                    className="w-full"
                    asChild
                    disabled={isSubmitting}
                  >
                    <Link href={routes.inventory.list}>Cancel</Link>
                  </Button>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>Information</CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-muted-foreground text-sm">
                    Fields marked with{' '}
                    <span className="text-destructive">*</span> are required.
                    All stock adjustments are permanent and cannot be deleted or
                    modified after creation.
                  </p>
                </CardContent>
              </Card>
            </div>
          </div>
        </form>
      </PageContent>
    </PageContainer>
  );
}
