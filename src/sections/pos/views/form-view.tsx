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

export function POSFormView() {
  const [posState, setPosState] = React.useState<POSState>({
    cart: posActions.createInitialCart(),
    customer_name: posActions.generateCustomerName(),
    payment_received: '0',
  });

  const [isLoading, setIsLoading] = React.useState(false);

  // Receipt modal state
  const [isReceiptModalOpen, setIsReceiptModalOpen] = React.useState(false);
  const [receiptData, setReceiptData] = React.useState<{
    sale_number: string;
    customer_name: string;
    items: CartItem[];
    subtotal: number;
    tax: number;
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
          discount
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
        discount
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
        // Prepare receipt data
        setReceiptData({
          sale_number: result.sale_number || '',
          customer_name: posState.customer_name,
          items: posState.cart.items,
          subtotal: posState.cart.subtotal,
          tax: posState.cart.tax,
          discount: decimalInputToNumber(posState.cart.cart_discount),
          total: posState.cart.total,
          payment_received: decimalInputToNumber(posState.payment_received),
          change_amount:decimalInputToNumber(posState.payment_received) - posState.cart.total,
          created_at: new Date().toISOString(),
        });

        // Show receipt modal
        setIsReceiptModalOpen(true);

        // Reset cart for next transaction
        setPosState({
          cart: posActions.createInitialCart(),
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
