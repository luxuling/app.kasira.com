'use client';

import * as React from 'react';
import Link from 'next/link';
import { transactionActions } from '@/lib/transaction-actions';
import { routes } from '@/lib/routes';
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
import { Separator } from '@/components/ui/separator';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import {
  ArrowLeft,
  Download,
  ReceiptText,
  Calendar,
  DollarSign,
  CreditCard,
  Printer,
  CheckCircle2,
  XCircle,
} from 'lucide-react';
import { formatCurrency, formatDateTime } from '@/lib/utils';
import { toast } from 'sonner';
import type { TransactionDetailResponse } from '@/types/transaction';
import { PDFDownloadLink } from '@react-pdf/renderer';
import { ReceiptDocument } from './receipt-pdf';
import { generateReceipt } from '@/lib/escpos-encoder';
import type { ReceiptData } from '@/types/printer';
import { useBluetoothPrinter } from '@/contexts/bluetooth-printer-context';

export default function TransactionDetailView({
  transactionId,
}: {
  transactionId: string;
}) {
  const [transaction, setTransaction] =
    React.useState<TransactionDetailResponse['data']>(null);
  const [loading, setLoading] = React.useState(true);
  const { print, isConnected, isConnecting } = useBluetoothPrinter();

  const fetchTransaction = React.useCallback(async () => {
    try {
      setLoading(true);
      const { data, error } =
        await transactionActions.fetchTransaction(transactionId);

      if (error) throw error;
      setTransaction(data);
    } catch (error) {
      console.error('Error fetching transaction:', error);
      toast.error('Failed to load transaction', {
        description: error instanceof Error ? error.message : 'Unknown error',
      });
    } finally {
      setLoading(false);
    }
  }, [transactionId]);

  React.useEffect(() => {
    fetchTransaction();
  }, [fetchTransaction]);

  const handlePrint = async () => {
    if (!isConnected) {
      toast.error('Printer not connected. Please connect the printer first.');
      return;
    }

    if (!transaction) return;

    try {
      const receiptData: ReceiptData = {
        sale_number: transaction.sale_number,
        customer_name: transaction.customer_name || 'N/A',
        items: transaction.sale_items.map((item) => ({
          id: item.id,
          product_name: item.product_name,
          quantity: item.quantity,
          subtotal: item.subtotal,
        })),
        subtotal: transaction.subtotal,
        tax: transaction.tax,
        tax_rate: transaction.tax_rate,
        discount: transaction.discount,
        total: transaction.total,
        payment_received: transaction.payment_received,
        change_amount: transaction.change_amount,
        created_at: transaction.created_at,
      };

      const receiptBytes = generateReceipt(receiptData);
      await print(receiptBytes);
      toast.success('Receipt printed successfully');
    } catch (error) {
      console.error('Print failed:', error);
      toast.error('Failed to print receipt. Check printer connection.');
    }
  };

  if (loading) {
    return (
      <PageContainer>
        <PageHeader>
          <div className="flex items-center gap-4">
            <Button variant="ghost" size="icon" asChild>
              <Link href={routes.transaction.list}>
                <ArrowLeft className="h-4 w-4" />
              </Link>
            </Button>
            <div className="flex-1">
              <PageTitle description="Loading transaction details...">
                Transaction Details
              </PageTitle>
            </div>
          </div>
        </PageHeader>
        <PageContent>
          <div className="flex items-center justify-center py-12">
            <div className="border-primary h-8 w-8 animate-spin rounded-full border-b-2"></div>
          </div>
        </PageContent>
      </PageContainer>
    );
  }

  if (!transaction) {
    return (
      <PageContainer>
        <PageHeader>
          <div className="flex items-center gap-4">
            <Button variant="ghost" size="icon" asChild>
              <Link href={routes.transaction.list}>
                <ArrowLeft className="h-4 w-4" />
              </Link>
            </Button>
            <div className="flex-1">
              <PageTitle description="Transaction not found">
                Transaction Details
              </PageTitle>
            </div>
          </div>
        </PageHeader>
        <PageContent>
          <Card>
            <CardContent className="pt-6">
              <div className="text-center">
                <p className="text-muted-foreground mb-4">
                  The transaction you&apos;re looking for doesn&apos;t exist or
                  has been deleted.
                </p>
                <Button asChild>
                  <Link href={routes.transaction.list}>
                    Back to Transactions
                  </Link>
                </Button>
              </div>
            </CardContent>
          </Card>
        </PageContent>
      </PageContainer>
    );
  }

  return (
    <PageContainer>
      <PageHeader>
        <div className="flex items-center gap-4">
          <Button variant="ghost" size="icon" asChild>
            <Link href={routes.transaction.list}>
              <ArrowLeft className="h-4 w-4" />
            </Link>
          </Button>
          <div className="flex-1">
            <PageTitle description="View detailed information about this transaction">
              Transaction Details
            </PageTitle>
          </div>
        </div>
      </PageHeader>

      <PageContent>
        <div className="grid gap-6 lg:grid-cols-3">
          <div className="space-y-6 lg:col-span-2">
            <Card>
              <CardHeader>
                <div className="flex items-center gap-3">
                  <div className="bg-primary/10 rounded-lg p-2">
                    <ReceiptText className="text-primary h-5 w-5" />
                  </div>
                  <div>
                    <CardTitle className="text-lg">
                      {transaction.sale_number}
                    </CardTitle>
                    <CardDescription>Sale Information</CardDescription>
                  </div>
                </div>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="flex items-start gap-3">
                  <Calendar className="text-muted-foreground mt-0.5 h-4 w-4" />
                  <div>
                    <p className="text-sm font-medium">Date & Time</p>
                    <p className="text-muted-foreground text-sm">
                      {formatDateTime(transaction.created_at)}
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <DollarSign className="text-muted-foreground mt-0.5 h-4 w-4" />
                  <div>
                    <p className="text-sm font-medium">Customer</p>
                    <p className="text-muted-foreground text-sm">
                      {transaction.customer_name || 'N/A'}
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <CreditCard className="text-muted-foreground mt-0.5 h-4 w-4" />
                  <div>
                    <p className="text-sm font-medium">Status</p>
                    <Badge
                      variant={transactionActions.getStatusVariant(
                        transaction.status
                      )}
                    >
                      {transactionActions.getStatusLabel(transaction.status)}
                    </Badge>
                  </div>
                </div>

                {transaction.notes && (
                  <>
                    <Separator />
                    <div className="flex items-start gap-3">
                      <div>
                        <p className="text-sm font-medium">Notes</p>
                        <p className="text-muted-foreground text-sm whitespace-pre-wrap">
                          {transaction.notes}
                        </p>
                      </div>
                    </div>
                  </>
                )}
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="text-lg">Items</CardTitle>
                <CardDescription>Products in this transaction</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="rounded-md border">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Product</TableHead>
                        <TableHead>SKU</TableHead>
                        <TableHead className="text-right">Qty</TableHead>
                        <TableHead className="text-right">Price</TableHead>
                        <TableHead className="text-right">Discount</TableHead>
                        <TableHead className="text-right">Subtotal</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {transaction.sale_items.map((item) => (
                        <TableRow key={item.id}>
                          <TableCell className="font-medium">
                            {item.product_name}
                          </TableCell>
                          <TableCell>
                            {item.sku ? (
                              <Badge
                                variant="secondary"
                                className="font-mono text-xs"
                              >
                                {item.sku}
                              </Badge>
                            ) : (
                              '-'
                            )}
                          </TableCell>
                          <TableCell className="text-right">
                            {item.quantity}
                          </TableCell>
                          <TableCell className="text-right">
                            {formatCurrency(item.unit_price)}
                          </TableCell>
                          <TableCell className="text-right">
                            {item.discount > 0
                              ? formatCurrency(item.discount)
                              : '-'}
                          </TableCell>
                          <TableCell className="text-right font-medium">
                            {formatCurrency(item.subtotal)}
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="text-lg">Payment Information</CardTitle>
                <CardDescription>Transaction payment details</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <span>Payment Method:</span>
                    <Badge variant="outline">
                      {transaction.payment_method
                        ? transaction.payment_method.toUpperCase()
                        : 'N/A'}
                    </Badge>
                  </div>
                  <div className="flex items-center justify-between">
                    <span>Amount Received:</span>
                    <span className="font-medium">
                      {formatCurrency(transaction.payment_received)}
                    </span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span>Change:</span>
                    <span className="font-medium text-green-600">
                      {formatCurrency(transaction.change_amount)}
                    </span>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          <div className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>Summary</CardTitle>
                <CardDescription>Transaction totals</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-center justify-between">
                  <span>Subtotal:</span>
                  <span>{formatCurrency(transaction.subtotal)}</span>
                </div>
                {transaction.discount > 0 && (
                  <div className="flex items-center justify-between">
                    <span className="text-red-600">Discount:</span>
                    <span className="text-red-600">
                      -{formatCurrency(transaction.discount)}
                    </span>
                  </div>
                )}
                <div className="flex items-center justify-between">
                  <span>Tax ({Math.round(transaction.tax_rate * 100)}%):</span>
                  <span>{formatCurrency(transaction.tax)}</span>
                </div>
                <Separator />
                <div className="flex items-center justify-between">
                  <span className="font-bold">Total:</span>
                  <span className="text-lg font-bold">
                    {formatCurrency(transaction.total)}
                  </span>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Actions</CardTitle>
                <CardDescription>Quick actions</CardDescription>
              </CardHeader>
              <CardContent>
                <PDFDownloadLink
                  document={
                    <ReceiptDocument
                      data={{
                        sale_number: transaction.sale_number,
                        customer_name: transaction.customer_name,
                        items: transaction.sale_items,
                        subtotal: transaction.subtotal,
                        tax: transaction.tax,
                        tax_rate: transaction.tax_rate,
                        discount: transaction.discount,
                        total: transaction.total,
                        payment_received: transaction.payment_received,
                        change_amount: transaction.change_amount,
                        created_at: transaction.created_at,
                      }}
                    />
                  }
                  fileName={`receipt-${transaction.sale_number}.pdf`}
                >
                  {({ loading, error }) => (
                    <Button
                      className="w-full cursor-pointer"
                      disabled={loading || !!error}
                    >
                      <Download className="mr-2 h-4 w-4" />
                      {loading
                        ? 'Generating PDF...'
                        : error
                          ? 'Error'
                          : 'Download Receipt'}
                    </Button>
                  )}
                </PDFDownloadLink>

                <Button
                  variant="outline"
                  className="mt-3 w-full"
                  onClick={handlePrint}
                  disabled={!isConnected || isConnecting}
                  isLoading={isConnecting}
                >
                  <Printer className="mr-2 h-4 w-4" />
                  {isConnected ? (
                    <>
                      <CheckCircle2 className="mr-1 h-4 w-4 text-green-600" />
                      Print Receipt
                    </>
                  ) : (
                    <>
                      <XCircle className="text-destructive mr-1 h-4 w-4" />
                      Print Receipt
                    </>
                  )}
                </Button>

                <Button variant="outline" className="mt-3 w-full" asChild>
                  <Link href={routes.transaction.list}>
                    <ArrowLeft className="h-4 w-4" />
                    Back to Transactions
                  </Link>
                </Button>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Details</CardTitle>
                <CardDescription>Additional information</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <p className="text-sm font-medium">Transaction ID</p>
                  <Badge variant="secondary" className="text-xs">
                    {transaction.id}
                  </Badge>
                </div>

                <Separator />

                <div className="space-y-2">
                  <p className="text-sm font-medium">Created</p>
                  <p className="text-muted-foreground text-sm">
                    {formatDateTime(transaction.created_at)}
                  </p>
                </div>

                {transaction.updated_at &&
                  transaction.updated_at !== transaction.created_at && (
                    <>
                      <Separator />
                      <div className="space-y-2">
                        <p className="text-sm font-medium">Last Updated</p>
                        <p className="text-muted-foreground text-sm">
                          {formatDateTime(transaction.updated_at)}
                        </p>
                      </div>
                    </>
                  )}
              </CardContent>
            </Card>
          </div>
        </div>
      </PageContent>
    </PageContainer>
  );
}
