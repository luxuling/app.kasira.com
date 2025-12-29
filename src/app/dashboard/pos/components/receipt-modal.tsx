'use client';

import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Separator } from '@/components/ui/separator';
import { CheckCircle } from 'lucide-react';
import type { CartItem } from '@/types/pos';
import { formatCurrency } from '@/lib/utils';
import { useBluetoothPrinter } from '@/hooks/use-bluetooth-printer';
import { generateReceipt } from '@/lib/escpos-encoder';
import type { ReceiptData } from '@/types/printer';
import { useEffect, useCallback } from 'react';
import { toast } from 'sonner';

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
  const { print, isConnected, isSupported } = useBluetoothPrinter();

  const handleAutoPrint = useCallback(async () => {
    if (!saleData || !isConnected) return;

    try {
      const receiptData: ReceiptData = {
        sale_number: saleData.sale_number,
        customer_name: saleData.customer_name,
        items: saleData.items.map((item) => ({
          id: item.id,
          product_name: item.product.name,
          quantity: item.quantity,
          subtotal: item.subtotal,
        })),
        subtotal: saleData.subtotal,
        tax: saleData.tax,
        discount: saleData.discount,
        total: saleData.total,
        payment_received: saleData.payment_received,
        change_amount: saleData.change_amount,
        created_at: saleData.created_at,
      };

      const receiptBytes = generateReceipt(receiptData);
      await print(receiptBytes);
      toast.success('Receipt printed successfully');
    } catch (error) {
      console.error('Print failed:', error);
      toast.error('Failed to print receipt. Check printer connection.');
    }
  }, [saleData, isConnected, print]);

  useEffect(() => {
    if (isOpen && !isSupported) {
      toast.error(
        'Bluetooth printing is not supported in this browser. Please use Chrome or Edge.',
        { duration: 5000 }
      );
    }
  }, [isOpen, isSupported]);

  useEffect(() => {
    if (isOpen && saleData && isConnected) {
      handleAutoPrint();
    }
  }, [isOpen, saleData, isConnected, handleAutoPrint]);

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
          <div className="space-y-2 text-center">
            <h2 className="text-xl font-bold">RECEIPT</h2>
            <p className="text-muted-foreground text-sm">
              Thank you for your purchase!
            </p>
          </div>

          <Separator />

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
                  <span>{formatCurrency(item.subtotal)}</span>
                </div>
              ))}
            </div>
          </div>

          <Separator />

          <div className="space-y-2">
            <div className="flex justify-between text-sm">
              <span>Subtotal:</span>
              <span>{formatCurrency(saleData.subtotal)}</span>
            </div>
            {saleData.discount > 0 && (
              <div className="flex justify-between text-sm">
                <span>Discount:</span>
                <span className="text-red-600">
                  -{formatCurrency(saleData.discount)}
                </span>
              </div>
            )}
            <div className="flex justify-between text-sm">
              <span>Tax (11%):</span>
              <span>{formatCurrency(saleData.tax)}</span>
            </div>
            <div className="flex justify-between font-bold">
              <span>Total:</span>
              <span>{formatCurrency(saleData.total)}</span>
            </div>

            <Separator />

            <div className="flex justify-between text-sm">
              <span>Cash Received:</span>
              <span>{formatCurrency(saleData.payment_received)}</span>
            </div>
            <div className="flex justify-between font-bold text-green-600">
              <span>Change:</span>
              <span>{formatCurrency(saleData.change_amount)}</span>
            </div>
          </div>

          <Separator />

          <div className="space-y-2 text-center">
            <p className="text-muted-foreground text-sm">Please come again!</p>
            <Button onClick={onClose} className="w-full">
              Close
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
