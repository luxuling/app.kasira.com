'use client';

import * as React from 'react';
import {
  PageContainer,
  PageHeader,
  PageTitle,
  PageContent,
} from '@/components/ui/page-container';
import { Separator } from '@/components/ui/separator';
import { posActions } from '@/lib/pos-actions';
import type { POSState, Product, CartItem } from '@/types/pos';
import ProductSearch from '@/app/dashboard/pos/components/product-search';
import CartView from '@/app/dashboard/pos/components/cart-view';
import CheckoutForm from '@/app/dashboard/pos/components/checkout-form';
import ReceiptModal from '@/app/dashboard/pos/components/receipt-modal';
import { decimalInputToNumber } from '@/lib/utils/number-formatter';
import { toast } from 'sonner';
import { generateReceipt } from '@/lib/escpos-encoder';
import { ReceiptData } from '@/types/printer';
import { useBluetoothPrinter } from '@/contexts/bluetooth-printer-context';

export function POSFormView() {
  const [posState, setPosState] = React.useState<POSState>({
    cart: {
      items: [],
      subtotal: 0,
      tax_rate: 0,
      tax: 0,
      cart_discount: '0',
      total: 0,
    },
    customer_name: posActions.generateCustomerName(),
    payment_received: '0',
  });

  React.useEffect(() => {
    const initializeCart = async () => {
      const cart = await posActions.createInitialCart();
      setPosState((prev) => ({
        ...prev,
        cart,
      }));
    };
    initializeCart();
  }, []);

  const { print, isConnected } = useBluetoothPrinter();

  const [isLoading, setIsLoading] = React.useState(false);

  // Receipt modal state
  const [isReceiptModalOpen, setIsReceiptModalOpen] = React.useState(false);
  const [receiptData, setReceiptData] = React.useState<{
    sale_number: string;
    customer_name: string;
    items: CartItem[];
    subtotal: number;
    tax: number;
    tax_rate: number;
    discount: number;
    total: number;
    payment_received: number;
    change_amount: number;
    created_at: string;
  } | null>(null);

  const updateCart = React.useCallback(
    (newItems: CartItem[], cartDiscount?: string) => {
      setPosState((prev) => {
        const discount = cartDiscount ?? prev.cart.cart_discount;
        const { subtotal, tax, total } = posActions.calculateCartTotals(
          newItems,
          discount,
          prev.cart.tax_rate
        );

        return {
          ...prev,
          cart: {
            ...prev.cart,
            items: newItems,
            subtotal,
            tax,
            total,
          },
        };
      });
    },
    []
  );

  const updateCartDiscount = React.useCallback((discount: string) => {
    setPosState((prev) => {
      const { subtotal, tax, total } = posActions.calculateCartTotals(
        prev.cart.items,
        discount,
        prev.cart.tax_rate
      );

      return {
        ...prev,
        cart: {
          ...prev.cart,
          cart_discount: discount,
          subtotal,
          tax,
          total,
        },
      };
    });
  }, []);

  const handlePrint = async (receiptData: ReceiptData) => {
    if (!isConnected) return;

    try {
      const receiptBytes = generateReceipt(receiptData);
      await print(receiptBytes);
      toast.success('Receipt printed successfully');
    } catch (error) {
      console.error('Print failed:', error);
      toast.error('Failed to print receipt. Check printer connection.');
    }
  };

  const completeSale = React.useCallback(async () => {
    if (posState.cart.items.length === 0) {
      return { success: false, error: 'Cart is empty' };
    }

    setIsLoading(true);

    try {
      const result = await posActions.completeSale(
        {
          customer_name: posState.customer_name,
          payment_method: 'cash',
          payment_received: posState.payment_received,
        },
        posState.cart
      );

      if (result.success) {
        await handlePrint({
          sale_number: result.sale_number || '',
          customer_name: posState.customer_name,
          items: posState.cart.items.map((item) => ({
            id: item.id,
            product_name: item.product.name,
            quantity:
              typeof item.quantity === 'string'
                ? decimalInputToNumber(item.quantity)
                : item.quantity,
            subtotal: item.subtotal,
          })),
          subtotal: posState.cart.subtotal,
          tax: posState.cart.tax,
          tax_rate: posState.cart.tax_rate,
          discount: decimalInputToNumber(posState.cart.cart_discount),
          total: posState.cart.total,
          payment_received: decimalInputToNumber(posState.payment_received),
          change_amount:
            decimalInputToNumber(posState.payment_received) -
            posState.cart.total,
          created_at: new Date().toISOString(),
        });
        // Prepare receipt data
        setReceiptData({
          sale_number: result.sale_number || '',
          customer_name: posState.customer_name,
          items: posState.cart.items,
          subtotal: posState.cart.subtotal,
          tax: posState.cart.tax,
          tax_rate: posState.cart.tax_rate,
          discount: decimalInputToNumber(posState.cart.cart_discount),
          total: posState.cart.total,
          payment_received: decimalInputToNumber(posState.payment_received),
          change_amount:
            decimalInputToNumber(posState.payment_received) -
            posState.cart.total,
          created_at: new Date().toISOString(),
        });

        // Show receipt modal
        setIsReceiptModalOpen(true);

        // Reset cart for next transaction
        const newCart = await posActions.createInitialCart();
        setPosState({
          cart: newCart,
          customer_name: posActions.generateCustomerName(),
          payment_received: '0',
        });
      }

      return result;
    } finally {
      setIsLoading(false);
    }
  }, [posState]);

  const closeReceiptModal = React.useCallback(() => {
    setIsReceiptModalOpen(false);
    setReceiptData(null);
  }, []);

  return (
    <PageContainer>
      <PageHeader>
        <PageTitle>Point of Sale</PageTitle>
      </PageHeader>
      <PageContent>
        <div className="grid h-full grid-cols-1 gap-6 lg:grid-cols-2">
          {/* Left Column - Product Search */}
          <div className="space-y-4">
            <ProductSearch
              onAddToCart={(product: Product, quantity: number) => {
                try {
                  const updatedItems = posActions.addToCart(
                    product,
                    quantity,
                    posState.cart.items
                  );
                  updateCart(updatedItems);
                  return { success: true };
                } catch (error) {
                  return {
                    success: false,
                    error:
                      error instanceof Error
                        ? error.message
                        : 'Failed to add item',
                  };
                }
              }}
              currentCartItems={posState.cart.items}
            />
          </div>

          {/* Right Column - Cart and Checkout */}
          <div className="space-y-4">
            <CartView
              cart={posState.cart}
              onUpdateItem={(
                itemId: string,
                field: string,
                value: string | number
              ) => {
                try {
                  const updatedItems = posActions.updateCartItem(
                    itemId,
                    field as 'quantity' | 'item_discount',
                    value,
                    posState.cart.items
                  );
                  updateCart(updatedItems);
                  return { success: true };
                } catch (error) {
                  return {
                    success: false,
                    error:
                      error instanceof Error
                        ? error.message
                        : 'Failed to update item',
                  };
                }
              }}
              onRemoveItem={(itemId: string) => {
                const updatedItems = posActions.removeFromCart(
                  itemId,
                  posState.cart.items
                );
                updateCart(updatedItems);
              }}
              onCartDiscountChange={updateCartDiscount}
            />

            <Separator />

            <CheckoutForm
              customerName={posState.customer_name}
              paymentReceived={posState.payment_received}
              cartTotal={posState.cart.total}
              onCustomerNameChange={(name: string) =>
                setPosState((prev) => ({ ...prev, customer_name: name }))
              }
              onPaymentReceivedChange={(amount: string) =>
                setPosState((prev) => ({ ...prev, payment_received: amount }))
              }
              onCompleteSale={completeSale}
              isLoading={isLoading}
            />
          </div>
        </div>
      </PageContent>

      {/* Receipt Modal */}
      <ReceiptModal
        isOpen={isReceiptModalOpen}
        onClose={closeReceiptModal}
        saleData={receiptData}
      />
    </PageContainer>
  );
}
