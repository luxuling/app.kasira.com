'use client';

import * as React from 'react';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Separator } from '@/components/ui/separator';
import { CheckCircle, Printer } from 'lucide-react';
import { decimalToInput } from '@/lib/utils/number-formatter';
import type { CartItem } from '@/types/pos';

interface ReceiptModalProps {
  isOpen: boolean;
  onClose: () => void;
  saleData: {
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
  } | null;
}

export default function ReceiptModal({
  isOpen,
  onClose,
  saleData,
}: ReceiptModalProps) {
  if (!saleData) return null;

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleString('en-US', {
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <CheckCircle className="h-5 w-5 text-green-600" />
            Sale Completed
          </DialogTitle>
        </DialogHeader>

        <div className="space-y-4">
          {/* Header */}
          <div className="space-y-2 text-center">
            <h2 className="text-xl font-bold">RECEIPT</h2>
            <p className="text-muted-foreground text-sm">
              Thank you for your purchase!
            </p>
          </div>

          <Separator />

          {/* Sale Info */}
          <div className="space-y-1 text-sm">
            <div className="flex justify-between">
              <span className="text-muted-foreground">Sale #:</span>
              <span className="font-medium">{saleData.sale_number}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground">Customer:</span>
              <span className="font-medium">{saleData.customer_name}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground">Date:</span>
              <span className="font-medium">
                {formatDate(saleData.created_at)}
              </span>
            </div>
          </div>

          <Separator />

          {/* Items */}
          <div className="space-y-2">
            <h3 className="font-medium">Items Purchased</h3>
            <div className="space-y-1 text-sm">
              {saleData.items.map((item) => (
                <div key={item.id} className="flex justify-between">
                  <div className="flex-1">
                    <span>{item.product.name}</span>
                    <span className="text-muted-foreground">
                      {' '}
                      x {item.quantity}
                    </span>
                  </div>
                  <span>${decimalToInput(item.subtotal)}</span>
                </div>
              ))}
            </div>
          </div>

          <Separator />

          {/* Summary */}
          <div className="space-y-2">
            <div className="flex justify-between text-sm">
              <span>Subtotal:</span>
              <span>${decimalToInput(saleData.subtotal)}</span>
            </div>
            {saleData.discount > 0 && (
              <div className="flex justify-between text-sm">
                <span>Discount:</span>
                <span className="text-red-600">
                  -${decimalToInput(saleData.discount)}
                </span>
              </div>
            )}
            <div className="flex justify-between text-sm">
              <span>Tax (11%):</span>
              <span>${decimalToInput(saleData.tax)}</span>
            </div>
            <div className="flex justify-between font-bold">
              <span>Total:</span>
              <span>${decimalToInput(saleData.total)}</span>
            </div>

            <Separator />

            <div className="flex justify-between text-sm">
              <span>Cash Received:</span>
              <span>${decimalToInput(saleData.payment_received)}</span>
            </div>
            <div className="flex justify-between font-bold text-green-600">
              <span>Change:</span>
              <span>${decimalToInput(saleData.change_amount)}</span>
            </div>
          </div>

          <Separator />

          {/* Footer */}
          <div className="space-y-2 text-center">
            <p className="text-muted-foreground text-sm">Please come again!</p>
            <div className="flex gap-2">
              <Button variant="outline" className="flex-1">
                <Printer className="mr-2 h-4 w-4" />
                Print
              </Button>
              <Button onClick={onClose} className="flex-1">
                Close
              </Button>
            </div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
