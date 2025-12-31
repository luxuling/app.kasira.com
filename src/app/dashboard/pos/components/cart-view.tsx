'use client';

import * as React from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Separator } from '@/components/ui/separator';
import { Badge } from '@/components/ui/badge';
import { Minus, Plus, Trash2, ShoppingCart } from 'lucide-react';
import { inputToDecimal } from '@/lib/utils/number-formatter';
import type { CartItem, POSCart } from '@/types/pos';
import { formatCurrency } from '@/lib/utils';
import { settingsActions } from '@/lib/settings-actions';

interface CartViewProps {
  cart: POSCart;
  onUpdateItem: (itemId: string, field: string, value: string | number) => void;
  onRemoveItem: (itemId: string) => void;
  onCartDiscountChange: (discount: string) => void;
}

export default function CartView({
  cart,
  onUpdateItem,
  onRemoveItem,
  onCartDiscountChange,
}: CartViewProps) {
  const [taxRate, setTaxRate] = React.useState<number>(0);

  React.useEffect(() => {
    const fetchTaxRate = async () => {
      const { data } = await settingsActions.getTaxRate();
      setTaxRate(data);
    };
    fetchTaxRate();
  }, []);

  const handleQuantityChange = (
    itemId: string,
    currentQuantity: number,
    change: number
  ) => {
    const newQuantity = Math.max(1, currentQuantity + change);
    onUpdateItem(itemId, 'quantity', newQuantity);
  };

  const handleDiscountChange = (itemId: string, value: string) => {
    const formattedValue = inputToDecimal(value);
    onUpdateItem(itemId, 'item_discount', formattedValue);
  };

  const handleCartDiscountChange = (value: string) => {
    const formattedValue = inputToDecimal(value);
    onCartDiscountChange(formattedValue);
  };

  const getStockStatusColor = (currentStock: number, quantity: number) => {
    if (currentStock === 0) return 'destructive';
    if (currentStock < quantity) return 'destructive';
    if (currentStock <= quantity + 2) return 'secondary';
    return 'default';
  };

  const getStockStatusText = (currentStock: number, quantity: number) => {
    if (currentStock === 0) return 'Out of Stock';
    if (currentStock < quantity) return 'Insufficient Stock';
    if (currentStock <= quantity + 2) return 'Low Stock';
    return 'In Stock';
  };

  if (!cart.items || cart.items.length === 0) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <ShoppingCart className="h-5 w-5" />
            Shopping Cart
          </CardTitle>
        </CardHeader>
        <CardContent className="p-8 text-center">
          <ShoppingCart className="text-muted-foreground mx-auto mb-4 h-12 w-12" />
          <p className="text-muted-foreground">Your cart is empty</p>
          <p className="text-muted-foreground text-sm">
            Add products to get started
          </p>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <ShoppingCart className="h-5 w-5" />
          Shopping Cart ({cart.items.length} items)
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Cart Items */}
        <div className="space-y-3">
          {cart.items.map((item: CartItem) => (
            <div key={item.id} className="space-y-2 rounded-lg border p-3">
              <div className="flex items-start justify-between">
                <div className="flex-1">
                  <h4 className="text-sm font-medium">{item.product.name}</h4>
                  <p className="text-muted-foreground text-xs">
                    SKU: {item.product.sku}
                  </p>
                  <p className="text-muted-foreground text-xs">
                    {formatCurrency(item.product.sell_price)} each
                  </p>
                </div>
                <div className="text-right">
                  <p className="font-semibold">
                    {formatCurrency(item.subtotal)}
                  </p>
                  <Badge
                    variant={getStockStatusColor(
                      item.product.current_stock,
                      item.quantity
                    )}
                    className="text-xs"
                  >
                    {getStockStatusText(
                      item.product.current_stock,
                      item.quantity
                    )}
                  </Badge>
                </div>
              </div>

              <div className="flex items-center gap-2">
                {/* Quantity Controls */}
                <div className="flex items-center gap-1 rounded border">
                  <Button
                    size="sm"
                    variant="ghost"
                    onClick={() =>
                      handleQuantityChange(item.id, item.quantity, -1)
                    }
                    disabled={item.quantity <= 1}
                    className="h-8 w-8 p-0"
                  >
                    <Minus className="h-3 w-3" />
                  </Button>
                  <span className="w-12 text-center text-sm font-medium">
                    {item.quantity}
                  </span>
                  <Button
                    size="sm"
                    variant="ghost"
                    onClick={() =>
                      handleQuantityChange(item.id, item.quantity, 1)
                    }
                    disabled={item.quantity >= item.product.current_stock}
                    className="h-8 w-8 p-0"
                  >
                    <Plus className="h-3 w-3" />
                  </Button>
                </div>

                {/* Item Discount */}
                <div className="flex-1">
                  <Input
                    placeholder="Item discount"
                    value={item.item_discount}
                    onChange={(e) =>
                      handleDiscountChange(item.id, e.target.value)
                    }
                    className="text-sm"
                  />
                </div>

                {/* Remove Button */}
                <Button
                  size="sm"
                  variant="ghost"
                  onClick={() => onRemoveItem(item.id)}
                  className="text-destructive hover:text-destructive h-8 w-8 p-0"
                >
                  <Trash2 className="h-3 w-3" />
                </Button>
              </div>
            </div>
          ))}
        </div>

        <Separator />

        {/* Cart Discount */}
        <div className="flex items-center justify-between">
          <span className="text-sm font-medium">Cart Discount:</span>
          <Input
            placeholder="0"
            value={cart.cart_discount}
            onChange={(e) => handleCartDiscountChange(e.target.value)}
            className="w-32 text-sm"
          />
        </div>

        <Separator />

        {/* Summary */}
        <div className="space-y-2">
          <div className="flex justify-between text-sm">
            <span>Subtotal:</span>
            <span>{formatCurrency(cart.subtotal)}</span>
          </div>
          <div className="flex justify-between text-sm">
            <span>Tax ({Math.round(taxRate * 100)}%):</span>
            <span>{formatCurrency(cart.tax)}</span>
          </div>
          <div className="flex justify-between text-lg font-semibold">
            <span>Total:</span>
            <span>{formatCurrency(cart.total)}</span>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
