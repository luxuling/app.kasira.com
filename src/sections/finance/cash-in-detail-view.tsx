'use client';

import * as React from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { financeActions } from '@/lib/finance-actions';
import { Button } from '@/components/ui/button';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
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
  TrendingUp,
  ReceiptText,
} from 'lucide-react';
import { toast } from 'sonner';
import { formatCurrency, formatDateTime } from '@/lib/utils';
import type { CashInWithSale } from '@/types/finance';

type CashInDetailViewProps = {
  cashInId: string;
};

export default function CashInDetailView({ cashInId }: CashInDetailViewProps) {
  const router = useRouter();
  const [loading, setLoading] = React.useState(true);
  const [cashIn, setCashIn] = React.useState<CashInWithSale | null>(null);

  const fetchCashIn = React.useCallback(async () => {
    try {
      setLoading(true);
      const { data, error } = await financeActions.fetchCashInDetail(cashInId);

      if (error) throw error;

      if (data) {
        setCashIn(data);
      }
    } catch (error) {
      toast.error('Failed to load cash in record', {
        description: error instanceof Error ? error.message : 'Unknown error',
      });
      router.push('/dashboard/finance/cash-in');
    } finally {
      setLoading(false);
    }
  }, [cashInId, router]);

  React.useEffect(() => {
    fetchCashIn();
  }, [fetchCashIn]);

  if (loading) {
    return (
      <PageContainer>
        <PageHeader>
          <div className="flex items-center gap-4">
            <Button variant="ghost" size="icon" asChild>
              <Link href="/dashboard/finance/cash-in">
                <ArrowLeft className="h-4 w-4" />
              </Link>
            </Button>
            <PageTitle description="View cash in details">
              Cash In Details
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

  if (!cashIn) {
    return null;
  }

  const { sales, sale_items } = cashIn;

  return (
    <PageContainer>
      <PageHeader>
        <div className="flex items-center gap-4">
          <Button variant="ghost" size="icon" asChild>
            <Link href="/dashboard/finance/cash-in">
              <ArrowLeft className="h-4 w-4" />
            </Link>
          </Button>
          <PageTitle description={`Cash In ${cashIn.code}`}>
            Cash In Details
          </PageTitle>
        </div>
      </PageHeader>

      <PageContent>
        <div className="grid gap-6 lg:grid-cols-3">
          <div className="space-y-6 lg:col-span-2">
            <Card>
              <CardHeader>
                <CardTitle>Related Sale Information</CardTitle>
                <CardDescription>
                  Details about the sale that generated this cash in record
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <label className="text-muted-foreground text-sm">
                      Sale Number
                    </label>
                    <div className="mt-1 flex items-center gap-2">
                      <ReceiptText className="text-muted-foreground h-4 w-4" />
                      <span className="font-medium">{sales.sale_number}</span>
                    </div>
                  </div>
                  <div>
                    <label className="text-muted-foreground text-sm">
                      Customer
                    </label>
                    <div className="mt-1 font-medium">
                      {sales.customer_name || 'Walk-in Customer'}
                    </div>
                  </div>
                  <div>
                    <label className="text-muted-foreground text-sm">
                      Date
                    </label>
                    <div className="mt-1 font-medium">
                      {formatDateTime(sales.created_at)}
                    </div>
                  </div>
                  <div>
                    <label className="text-muted-foreground text-sm">
                      Status
                    </label>
                    <div className="mt-1">
                      <Badge variant="default">Completed</Badge>
                    </div>
                  </div>
                </div>

                <div className="space-y-2 border-t pt-4">
                  <div className="flex justify-between">
                    <span>Subtotal</span>
                    <span className="font-medium">
                      {formatCurrency(sales.subtotal)}
                    </span>
                  </div>
                  <div className="text-muted-foreground flex justify-between">
                    <span>Tax ({Math.round(sales.tax_rate * 100)}%)</span>
                    <span>{formatCurrency(sales.tax)}</span>
                  </div>
                  <div className="text-muted-foreground flex justify-between">
                    <span>Discount</span>
                    <span>-{formatCurrency(sales.discount)}</span>
                  </div>
                  <div className="flex justify-between text-lg font-semibold">
                    <span>Total</span>
                    <span>{formatCurrency(sales.total)}</span>
                  </div>
                </div>

                <div className="space-y-2 border-t pt-4">
                  <div className="flex justify-between">
                    <span>Payment Method</span>
                    <span className="font-medium">
                      {sales.payment_method?.toUpperCase() || '-'}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span>Payment Received</span>
                    <span className="font-medium">
                      {formatCurrency(sales.payment_received)}
                    </span>
                  </div>
                  <div className="flex justify-between font-semibold text-green-600">
                    <span>Change</span>
                    <span>{formatCurrency(sales.change_amount)}</span>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Sale Items</CardTitle>
                <CardDescription>
                  Items sold with individual profit calculations
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="rounded-md border">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Product</TableHead>
                        <TableHead>SKU</TableHead>
                        <TableHead className="text-right">Qty</TableHead>
                        <TableHead className="text-right">Unit Price</TableHead>
                        <TableHead className="text-right">Buy Price</TableHead>
                        <TableHead className="text-right">Discount</TableHead>
                        <TableHead className="text-right">Revenue</TableHead>
                        <TableHead className="text-right">Cost</TableHead>
                        <TableHead className="text-right">Profit</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {sale_items.map((item) => (
                        <TableRow key={item.id}>
                          <TableCell className="font-medium">
                            <div className="flex items-center gap-2">
                              <Package className="text-muted-foreground h-4 w-4" />
                              {item.product_name}
                            </div>
                          </TableCell>
                          <TableCell>{item.sku || '-'}</TableCell>
                          <TableCell className="text-right">
                            {item.quantity}
                          </TableCell>
                          <TableCell className="text-right">
                            {formatCurrency(item.unit_price)}
                          </TableCell>
                          <TableCell className="text-right">
                            {formatCurrency(item.buy_price)}
                          </TableCell>
                          <TableCell className="text-muted-foreground text-right">
                            {formatCurrency(item.discount)}
                          </TableCell>
                          <TableCell className="text-right">
                            {formatCurrency(
                              item.unit_price * item.quantity - item.discount
                            )}
                          </TableCell>
                          <TableCell className="text-right">
                            {formatCurrency(item.buy_price * item.quantity)}
                          </TableCell>
                          <TableCell className="text-right">
                            <span
                              className={
                                item.item_profit >= 0
                                  ? 'text-green-600'
                                  : 'text-red-600'
                              }
                            >
                              {formatCurrency(item.item_profit)}
                            </span>
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </div>
              </CardContent>
            </Card>
          </div>

          <div className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>Cash In Summary</CardTitle>
                <CardDescription>
                  Financial details of this cash in record
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <div className="text-muted-foreground flex items-center gap-2">
                    <ReceiptText className="h-4 w-4" />
                    <label className="text-sm">Code</label>
                  </div>
                  <span className="font-semibold">{cashIn.code}</span>
                </div>

                <div className="space-y-2">
                  <div className="text-muted-foreground flex items-center gap-2">
                    <DollarSign className="h-4 w-4" />
                    <label className="text-sm">Amount</label>
                  </div>
                  <span className="text-lg font-semibold">
                    {formatCurrency(cashIn.amount)}
                  </span>
                </div>

                <div className="space-y-2">
                  <div className="text-muted-foreground flex items-center gap-2">
                    <TrendingUp className="h-4 w-4" />
                    <label className="text-sm">Gross Profit</label>
                  </div>
                  <span className="text-lg font-semibold text-green-600">
                    {formatCurrency(cashIn.gross_profit)}
                  </span>
                  <p className="text-muted-foreground text-xs">
                    Total revenue from sale
                  </p>
                </div>

                <div className="space-y-2">
                  <div className="text-muted-foreground flex items-center gap-2">
                    <TrendingUp className="h-4 w-4" />
                    <label className="text-sm">Net Profit</label>
                  </div>
                  <span className="text-lg font-semibold text-green-600">
                    {formatCurrency(cashIn.net_profit)}
                  </span>
                  <p className="text-muted-foreground text-xs">
                    Revenue - Cost of goods sold
                  </p>
                </div>

                <div className="space-y-2">
                  <label className="text-muted-foreground text-sm">
                    Description
                  </label>
                  <span className="text-sm">{cashIn.description}</span>
                </div>

                <div className="space-y-2">
                  <label className="text-muted-foreground text-sm">
                    Date Created
                  </label>
                  <span className="text-sm">
                    {formatDateTime(cashIn.created_at)}
                  </span>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Quick Stats</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-muted-foreground text-sm">
                    Total Items
                  </span>
                  <Badge variant="secondary">{sale_items.length}</Badge>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-muted-foreground text-sm">
                    Profitable Items
                  </span>
                  <Badge variant="default">
                    {sale_items.filter((i) => i.item_profit > 0).length}
                  </Badge>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-muted-foreground text-sm">
                    Unprofitable Items
                  </span>
                  <Badge variant="destructive">
                    {sale_items.filter((i) => i.item_profit < 0).length}
                  </Badge>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </PageContent>
    </PageContainer>
  );
}
