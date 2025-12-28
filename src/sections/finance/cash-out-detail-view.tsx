'use client';

import * as React from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { financeActions } from '@/lib/finance-actions';
import { Button } from '@/components/ui/button';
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
import { Badge } from '@/components/ui/badge';
import {
  ArrowLeft,
  Loader2,
  Package,
  DollarSign,
  AlertCircle,
} from 'lucide-react';
import { toast } from 'sonner';
import { formatCurrency, formatDateTime } from '@/lib/utils';
import type { CashOutWithAdjustment } from '@/types/finance';

type CashOutDetailViewProps = {
  cashOutId: string;
};

export default function CashOutDetailView({
  cashOutId,
}: CashOutDetailViewProps) {
  const router = useRouter();
  const [loading, setLoading] = React.useState(true);
  const [cashOut, setCashOut] = React.useState<CashOutWithAdjustment | null>(
    null
  );

  const fetchCashOut = React.useCallback(async () => {
    try {
      setLoading(true);
      const { data, error } =
        await financeActions.fetchCashOutDetail(cashOutId);

      if (error) throw error;

      if (data) {
        setCashOut(data);
      }
    } catch (error) {
      toast.error('Failed to load cash out record', {
        description: error instanceof Error ? error.message : 'Unknown error',
      });
      router.push('/dashboard/finance/cash-out');
    } finally {
      setLoading(false);
    }
  }, [cashOutId, router]);

  React.useEffect(() => {
    fetchCashOut();
  }, [fetchCashOut]);

  if (loading) {
    return (
      <PageContainer>
        <PageHeader>
          <div className="flex items-center gap-4">
            <Button variant="ghost" size="icon" asChild>
              <Link href="/dashboard/finance/cash-out">
                <ArrowLeft className="h-4 w-4" />
              </Link>
            </Button>
            <PageTitle description="View cash out details">
              Cash Out Details
            </PageTitle>
          </div>
        </PageHeader>
        <PageContent>
          <div className="flex items-center justify-center py-12">
            <Loader2 className="text-muted-foreground h-8 w-8 animate-spin" />
          </div>
        </PageContent>
      </PageContainer>
    );
  }

  if (!cashOut) {
    return null;
  }

  const { stock_adjustments, products } = cashOut;

  return (
    <PageContainer>
      <PageHeader>
        <div className="flex items-center gap-4">
          <Button variant="ghost" size="icon" asChild>
            <Link href="/dashboard/finance/cash-out">
              <ArrowLeft className="h-4 w-4" />
            </Link>
          </Button>
          <PageTitle description={`Cash Out ${cashOut.code}`}>
            Cash Out Details
          </PageTitle>
        </div>
      </PageHeader>

      <PageContent>
        <div className="grid gap-6 lg:grid-cols-3">
          <div className="space-y-6 lg:col-span-2">
            <Card>
              <CardHeader>
                <CardTitle>Related Stock Adjustment</CardTitle>
                <CardDescription>
                  Details about the stock adjustment that generated this cash
                  out
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <label className="text-muted-foreground text-sm">
                      Product Name
                    </label>
                    <div className="mt-1 flex items-center gap-2">
                      <Package className="text-muted-foreground h-4 w-4" />
                      <span className="font-medium">{products.name}</span>
                    </div>
                  </div>
                  <div>
                    <label className="text-muted-foreground text-sm">SKU</label>
                    <div className="mt-1 font-medium">
                      {products.sku || '-'}
                    </div>
                  </div>
                  <div>
                    <label className="text-muted-foreground text-sm">
                      Adjustment Type
                    </label>
                    <div className="mt-1">
                      <Badge variant="default">IN</Badge>
                    </div>
                  </div>
                  <div>
                    <label className="text-muted-foreground text-sm">
                      Date
                    </label>
                    <div className="mt-1 font-medium">
                      {formatDateTime(stock_adjustments.created_at)}
                    </div>
                  </div>
                </div>

                <div className="space-y-2 border-t pt-4">
                  <div className="flex justify-between">
                    <span>Quantity</span>
                    <span className="font-medium">
                      {stock_adjustments.quantity}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span>Buy Price</span>
                    <span className="font-medium">
                      {formatCurrency(products.buy_price)}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span>Sell Price</span>
                    <span className="font-medium">
                      {formatCurrency(products.sell_price)}
                    </span>
                  </div>
                  <div className="flex justify-between text-lg font-semibold text-red-600">
                    <span>Total Cost</span>
                    <span>
                      {formatCurrency(
                        stock_adjustments.quantity * products.buy_price
                      )}
                    </span>
                  </div>
                </div>

                {stock_adjustments.reason && (
                  <div className="border-t pt-4">
                    <label className="text-muted-foreground text-sm">
                      Reason
                    </label>
                    <div className="mt-1 flex items-start gap-2">
                      <AlertCircle className="text-muted-foreground mt-0.5 h-4 w-4" />
                      <span className="font-medium">
                        {stock_adjustments.reason}
                      </span>
                    </div>
                  </div>
                )}

                {stock_adjustments.reference_no && (
                  <div className="space-y-2">
                    <label className="text-muted-foreground text-sm">
                      Reference No.
                    </label>
                    <span className="font-medium">
                      {stock_adjustments.reference_no}
                    </span>
                  </div>
                )}

                {stock_adjustments.notes && (
                  <div className="space-y-2">
                    <label className="text-muted-foreground text-sm">
                      Notes
                    </label>
                    <span className="text-sm">{stock_adjustments.notes}</span>
                  </div>
                )}
              </CardContent>
            </Card>
          </div>

          <div className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>Cash Out Summary</CardTitle>
                <CardDescription>
                  Financial details of this cash out record
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <div className="text-muted-foreground flex items-center gap-2">
                    <DollarSign className="h-4 w-4" />
                    <label className="text-sm">Code</label>
                  </div>
                  <span className="font-semibold">{cashOut.code}</span>
                </div>

                <div className="space-y-2">
                  <div className="text-muted-foreground flex items-center gap-2">
                    <DollarSign className="h-4 w-4" />
                    <label className="text-sm">Amount</label>
                  </div>
                  <span className="text-lg font-semibold text-red-600">
                    {formatCurrency(cashOut.amount)}
                  </span>
                  <p className="text-muted-foreground text-xs">
                    Quantity × Buy Price
                  </p>
                </div>

                <div className="space-y-2">
                  <label className="text-muted-foreground text-sm">
                    Description
                  </label>
                  <span className="text-sm">{cashOut.description}</span>
                </div>

                <div className="space-y-2">
                  <label className="text-muted-foreground text-sm">
                    Date Created
                  </label>
                  <span className="text-sm">
                    {formatDateTime(cashOut.created_at)}
                  </span>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Product Information</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-muted-foreground text-sm">
                    Buy Price
                  </span>
                  <span className="font-medium">
                    {formatCurrency(products.buy_price)}
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-muted-foreground text-sm">
                    Sell Price
                  </span>
                  <span className="font-medium">
                    {formatCurrency(products.sell_price)}
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-muted-foreground text-sm">
                    Potential Margin
                  </span>
                  <span className="font-medium text-green-600">
                    {formatCurrency(products.sell_price - products.buy_price)}
                  </span>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </PageContent>
    </PageContainer>
  );
}
