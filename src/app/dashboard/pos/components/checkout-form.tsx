'use client';

import * as React from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Separator } from '@/components/ui/separator';
import { Receipt, DollarSign, User, Calculator } from 'lucide-react';
import {
  decimalToInput,
  inputToDecimal,
  decimalInputToNumber,
} from '@/lib/utils/number-formatter';
import { toast } from 'sonner';
import { formatCurrency } from '@/lib/utils';
interface Props {
  customerName: string;
  paymentReceived: string;
  cartTotal: number;
  onCustomerNameChange: (name: string) => void;
  onPaymentReceivedChange: (amount: string) => void;
  onCompleteSale: () => Promise<{ success: boolean; error?: string }>;
  isLoading: boolean;
}

export default function CheckoutForm({
  customerName,
  paymentReceived,
  cartTotal,
  onCustomerNameChange,
  onPaymentReceivedChange,
  onCompleteSale,
  isLoading,
}: Props) {
  const changeAmount = React.useMemo(() => {
    const received = decimalInputToNumber(paymentReceived);
    return Math.max(0, received - cartTotal);
  }, [paymentReceived, cartTotal]);

  const canCompleteSale = React.useMemo(() => {
    const received = decimalInputToNumber(paymentReceived);
    return received >= cartTotal && cartTotal > 0;
  }, [paymentReceived, cartTotal]);

  const handlePaymentReceivedChange = (value: string) => {
    const formattedValue = inputToDecimal(value);
    onPaymentReceivedChange(formattedValue);
  };

  const handleCompleteSale = async () => {
    if (!canCompleteSale) {
      toast.error('Please ensure payment covers the total amount');
      return;
    }

    try {
      const result = await onCompleteSale();
      if (result.success) {
        toast.success('Sale completed successfully!');
      } else {
        toast.error(result.error || 'Failed to complete sale');
      }
    } catch (error) {
      console.error(error)
      toast.error('An unexpected error occurred');
    }
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Receipt className="h-5 w-5" />
          Checkout
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Customer Information */}
        <div className="space-y-2">
          <Label htmlFor="customer-name" className="flex items-center gap-2">
            <User className="h-4 w-4" />
            Customer Name
          </Label>
          <Input
            id="customer-name"
            placeholder="Customer name"
            value={customerName}
            onChange={(e) => onCustomerNameChange(e.target.value)}
          />
        </div>

        <Separator />

        {/* Payment Information */}
        <div className="space-y-2">
          <Label htmlFor="payment-received" className="flex items-center gap-2">
            <DollarSign className="h-4 w-4" />
            Cash Received
          </Label>
          <Input
            id="payment-received"
            placeholder="0"
            value={paymentReceived}
            onChange={(e) => handlePaymentReceivedChange(e.target.value)}
            className="text-lg font-semibold"
          />
        </div>

        <Separator />

        {/* Summary */}
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <span className="flex items-center gap-2">
              <Calculator className="h-4 w-4" />
              Total Amount:
            </span>
            <span className="text-xl font-bold">
              {formatCurrency(cartTotal)}
            </span>
          </div>

          <div className="flex items-center justify-between">
            <span>Change:</span>
            <span
              className={`text-lg font-semibold ${changeAmount > 0 ? 'text-green-600' : 'text-gray-500'}`}
            >
              {formatCurrency(changeAmount)}
            </span>
          </div>
        </div>

        <Separator />

        {/* Action Buttons */}
        <div className="space-y-2">
          <Button
            onClick={handleCompleteSale}
            disabled={!canCompleteSale || isLoading}
            className="w-full"
            size="lg"
          >
            {isLoading ? 'Processing Sale...' : 'Complete Sale'}
          </Button>

          {cartTotal === 0 && (
            <p className="text-muted-foreground text-center text-sm">
              Add items to cart to complete sale
            </p>
          )}

          {cartTotal > 0 && !canCompleteSale && (
            <p className="text-destructive text-center text-sm">
              Payment amount must be at least {formatCurrency(cartTotal)}
            </p>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
