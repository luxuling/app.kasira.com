'use client';

import * as React from 'react';
import Link from 'next/link';
import { transactionActions } from '@/lib/transaction-actions';
import { routes } from '@/lib/routes';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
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
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Calendar } from '@/components/ui/calendar';
import {
  Search,
  Eye,
  ChevronLeft,
  ChevronRight,
  Calendar as CalendarIcon,
  X,
  ReceiptText,
} from 'lucide-react';
import { toast } from 'sonner';
import { useDebounce } from '@/hooks/use-debounce';
import { formatCurrency, formatDateTime } from '@/lib/utils';
import type {
  TransactionListFilters,
  TransactionResponse,
} from '@/types/transaction';
import { dateTimeUtils } from '@/lib/utils/time';

export default function TransactionsView() {
  const [transactions, setTransactions] = React.useState<
    TransactionResponse['data']
  >([]);
  const [pagination, setPagination] = React.useState<
    TransactionResponse['pagination'] | null
  >(null);
  const [loading, setLoading] = React.useState(true);
  const [inputSearch, setInputSearch] = React.useState('');
  const [filters, setFilters] = React.useState<TransactionListFilters>({
    search: '',
    status: 'all',
    date_from: undefined,
    date_to: undefined,
    page: 1,
    per_page: 10,
  });
  const [currentPage, setCurrentPage] = React.useState(1);
  const searchDebounce = useDebounce(inputSearch, 800);

  const [dateRangeOpen, setDateRangeOpen] = React.useState(false);
  const [dateRange, setDateRange] = React.useState<{
    from: Date | undefined;
    to: Date | undefined;
  }>(() => {
    const now = new Date();
    const firstDay = new Date(now.getFullYear(), now.getMonth(), 1);
    const lastDay = new Date(now.getFullYear(), now.getMonth() + 1, 0);

    return {
      from: firstDay,
      to: lastDay,
    };
  });

  const fetchTransactions = React.useCallback(
    async (page?: number) => {
      try {
        setLoading(true);
        const pageNum = page || filters.page || 1;
        const updatedFilters = { ...filters, page: pageNum };

        const {
          data,
          pagination: pagData,
          error,
        } = await transactionActions.fetchTransactions(updatedFilters);

        if (error) throw error;
        setTransactions(data || []);
        setPagination(pagData);

        if (page !== undefined) {
          setFilters((prev) => ({ ...prev, page }));
          setCurrentPage(pageNum);
        }
      } catch (error) {
        toast.error('Failed to load transactions', {
          description: error instanceof Error ? error.message : 'Unknown error',
        });
      } finally {
        setLoading(false);
      }
    },
    [filters]
  );

  React.useEffect(() => {
    setFilters((prev) => ({
      ...prev,
      search: searchDebounce,
      page: 1,
    }));
  }, [searchDebounce]);

  React.useEffect(() => {
    fetchTransactions();
  }, [fetchTransactions]);

  const handleDateRangeSelect = (
    range: { from?: Date; to?: Date } | undefined
  ) => {
    if (!range) {
      setDateRange({ from: undefined, to: undefined });
      return;
    }

    if (dateRange.from && dateRange.to) {
      setDateRange({
        from: range.to,
        to: undefined,
      });
      return;
    }

    setDateRange({
      from: range.from || undefined,
      to: range.to || undefined,
    });

    if (range.from && range.to) {
      const fromDate = dateTimeUtils.formatISO(range.from);
      const toDate = dateTimeUtils.formatISO(range.to);
      setFilters((prev) => ({
        ...prev,
        date_from: fromDate,
        date_to: toDate,
        page: 1,
      }));
      setCurrentPage(1);
      setDateRangeOpen(false);
    }
  };

  const handleStatusChange = async (status: string) => {
    const updatedFilters = {
      ...filters,
      status: status as TransactionListFilters['status'],
      page: 1,
    };
    setFilters(updatedFilters);
    setCurrentPage(1);
    await fetchTransactions(1);
  };

  const clearFilters = async () => {
    setInputSearch('');
    setFilters({
      search: '',
      status: 'all',
      date_from: undefined,
      date_to: undefined,
      page: 1,
      per_page: 10,
    });

    setDateRange(() => {
      const now = new Date();
      const firstDay = new Date(now.getFullYear(), now.getMonth(), 1);
      const lastDay = new Date(now.getFullYear(), now.getMonth() + 1, 0);

      return {
        from: firstDay,
        to: lastDay,
      };
    });
    setCurrentPage(1);
    await fetchTransactions(1);
  };

  const hasActiveFilters =
    filters.search ||
    (filters.status && filters.status !== 'all') ||
    filters.date_from ||
    filters.date_to;

  return (
    <PageContainer>
      <PageHeader>
        <PageTitle description="View and manage all transactions">
          Transactions
        </PageTitle>
      </PageHeader>

      <PageContent>
        <Card>
          <CardHeader>
            <CardTitle>All Transactions</CardTitle>
            <CardDescription>
              A list of all sales transactions in your system
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="mb-4 space-y-3">
              <div className="flex flex-wrap gap-3">
                <div className="relative min-w-[200px] flex-1">
                  <Search className="text-muted-foreground absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2" />
                  <Input
                    placeholder="Search by sale # or customer..."
                    value={inputSearch}
                    onChange={(e) => setInputSearch(e.target.value)}
                    className="pl-9"
                  />
                </div>

                <Button
                  variant="outline"
                  onClick={() => setDateRangeOpen(true)}
                  className="flex items-center gap-2"
                >
                  <CalendarIcon className="h-4 w-4" />
                  {filters.date_from || filters.date_to
                    ? 'Date Range Selected'
                    : 'Date Range'}
                </Button>

                <select
                  value={filters.status || 'all'}
                  onChange={(e) => handleStatusChange(e.target.value)}
                  className="border-input focus-visible:ring-ring flex h-9 w-fit rounded-md border bg-transparent px-3 py-1 text-sm shadow-sm transition-colors focus-visible:ring-1 focus-visible:outline-none"
                >
                  <option value="all">All Status</option>
                  <option value="completed">Completed</option>
                  <option value="void">Void</option>
                  <option value="refunded">Refunded</option>
                </select>

                {hasActiveFilters && (
                  <Button variant="ghost" onClick={clearFilters}>
                    <X className="mr-2 h-4 w-4" />
                    Clear
                  </Button>
                )}
              </div>
            </div>

            <div className="rounded-md border">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Sale #</TableHead>
                    <TableHead>Date</TableHead>
                    <TableHead>Customer</TableHead>
                    <TableHead>Items</TableHead>
                    <TableHead>Total</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead className="w-[100px]"></TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {loading ? (
                    <TableRow>
                      <TableCell colSpan={7} className="py-8 text-center">
                        Loading transactions...
                      </TableCell>
                    </TableRow>
                  ) : transactions && transactions.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={7} className="py-8 text-center">
                        {hasActiveFilters
                          ? 'No transactions found matching your filters.'
                          : 'No transactions yet.'}
                      </TableCell>
                    </TableRow>
                  ) : (
                    transactions?.map((transaction) => (
                      <TableRow key={transaction.id}>
                        <TableCell className="font-medium">
                          <div className="flex items-center gap-2">
                            <ReceiptText className="text-muted-foreground h-4 w-4" />
                            <span>{transaction.sale_number}</span>
                          </div>
                        </TableCell>
                        <TableCell>
                          {formatDateTime(transaction.created_at)}
                        </TableCell>
                        <TableCell>
                          {transaction.customer_name || '-'}
                        </TableCell>
                        <TableCell>{transaction.items_count || 0}</TableCell>
                        <TableCell className="font-medium">
                          {formatCurrency(transaction.total)}
                        </TableCell>
                        <TableCell>
                          <Badge
                            variant={transactionActions.getStatusVariant(
                              transaction.status
                            )}
                          >
                            {transactionActions.getStatusLabel(
                              transaction.status
                            )}
                          </Badge>
                        </TableCell>
                        <TableCell>
                          <div className="flex items-center gap-1">
                            <Button
                              asChild
                              variant="ghost"
                              size="icon"
                              className="h-8 w-8"
                            >
                              <Link
                                href={routes.transaction.detail(transaction.id)}
                              >
                                <Eye className="h-4 w-4" />
                                <span className="sr-only">View</span>
                              </Link>
                            </Button>
                          </div>
                        </TableCell>
                      </TableRow>
                    ))
                  )}
                </TableBody>
              </Table>
            </div>

            {pagination && pagination.total > 0 && (
              <div className="mt-4 flex items-center justify-between">
                <div className="text-muted-foreground text-sm">
                  Showing{' '}
                  {(pagination.currentPage - 1) * pagination.perPage + 1} to{' '}
                  {Math.min(
                    pagination.currentPage * pagination.perPage,
                    pagination.total
                  )}{' '}
                  of {pagination.total} transactions
                </div>
                <div className="flex items-center gap-2">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => fetchTransactions(currentPage - 1)}
                    disabled={!pagination.hasPrevPage}
                  >
                    <ChevronLeft className="mr-1 h-4 w-4" />
                    Previous
                  </Button>
                  <div className="text-sm">
                    Page {pagination.currentPage} of {pagination.totalPages}
                  </div>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => fetchTransactions(currentPage + 1)}
                    disabled={!pagination.hasNextPage}
                  >
                    Next
                    <ChevronRight className="ml-1 h-4 w-4" />
                  </Button>
                </div>
              </div>
            )}
          </CardContent>
        </Card>

        <Dialog open={dateRangeOpen} onOpenChange={setDateRangeOpen}>
          <DialogContent className="">
            <DialogHeader>
              <DialogTitle className="sr-only">Select Date Range</DialogTitle>
            </DialogHeader>
            <Calendar
              mode="range"
              selected={dateRange}
              onSelect={handleDateRangeSelect}
              numberOfMonths={2}
              required={false}
              className="p-0"
            />
          </DialogContent>
        </Dialog>
      </PageContent>
    </PageContainer>
  );
}
