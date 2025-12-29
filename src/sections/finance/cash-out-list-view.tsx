'use client';

import * as React from 'react';
import Link from 'next/link';
import { financeActions } from '@/lib/finance-actions';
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
  ArrowUpRight,
} from 'lucide-react';
import { toast } from 'sonner';
import { useDebounce } from '@/hooks/use-debounce';
import { formatCurrency, formatDateTime } from '@/lib/utils';
import type { CashOut, CashOutListFilters } from '@/types/finance';
import { dateTimeUtils } from '@/lib/utils/time';

type CashOutWithAdjustmentInfo = CashOut & {
  stock_adjustments: {
    reason: string;
  };
};

export default function CashOutListView() {
  const [cashOutList, setCashOutList] = React.useState<
    CashOutWithAdjustmentInfo[]
  >([]);
  const [pagination, setPagination] = React.useState<{
    currentPage: number;
    perPage: number;
    total: number;
    totalPages: number;
    hasNextPage: boolean;
    hasPrevPage: boolean;
  } | null>(null);
  const [loading, setLoading] = React.useState(true);
  const [inputSearch, setInputSearch] = React.useState('');
  const [filters, setFilters] = React.useState<CashOutListFilters>({
    search: '',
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

  const fetchCashOut = React.useCallback(
    async (page?: number) => {
      try {
        setLoading(true);
        const pageNum = page || filters.page || 1;
        const updatedFilters = { ...filters, page: pageNum };

        const response = await financeActions.fetchCashOut(updatedFilters);

        if (response.error) throw response.error;
        setCashOutList((response.data as CashOutWithAdjustmentInfo[]) || []);
        setPagination(response.pagination);

        if (page !== undefined) {
          setFilters((prev) => ({ ...prev, page }));
          setCurrentPage(pageNum);
        }
      } catch (error) {
        toast.error('Failed to load cash out records', {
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
    fetchCashOut();
  }, [fetchCashOut]);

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

  const clearFilters = async () => {
    setInputSearch('');
    setFilters({
      search: '',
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
    await fetchCashOut(1);
  };

  const hasActiveFilters =
    filters.search || filters.date_from || filters.date_to;

  return (
    <PageContainer>
      <PageHeader>
        <PageTitle description="View all money going out for restocking">
          Cash Out
        </PageTitle>
      </PageHeader>

      <PageContent>
        <Card>
          <CardHeader>
            <CardTitle>All Cash Out Records</CardTitle>
            <CardDescription>
              A list of all cash out records from stock restocking
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="mb-4 space-y-3">
              <div className="flex flex-wrap gap-3">
                <div className="relative min-w-[200px] flex-1">
                  <Search className="text-muted-foreground absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2" />
                  <Input
                    placeholder="Search by code..."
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
                    <TableHead>Code</TableHead>
                    <TableHead>Date</TableHead>
                    <TableHead>Description</TableHead>
                    <TableHead>Reason</TableHead>
                    <TableHead>Amount</TableHead>
                    <TableHead className="w-[100px]"></TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {loading ? (
                    <TableRow>
                      <TableCell colSpan={6} className="py-8 text-center">
                        Loading records...
                      </TableCell>
                    </TableRow>
                  ) : cashOutList && cashOutList.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={6} className="py-8 text-center">
                        {hasActiveFilters
                          ? 'No records found matching your filters.'
                          : 'No cash out records yet.'}
                      </TableCell>
                    </TableRow>
                  ) : (
                    cashOutList?.map((record) => (
                      <TableRow key={record.id}>
                        <TableCell className="font-medium">
                          <div className="flex items-center gap-2">
                            <ArrowUpRight className="h-4 w-4 text-red-600" />
                            <span>{record.code}</span>
                          </div>
                        </TableCell>
                        <TableCell>
                          {formatDateTime(record.created_at)}
                        </TableCell>
                        <TableCell>{record.description}</TableCell>
                        <TableCell>
                          {record.stock_adjustments?.reason || '-'}
                        </TableCell>
                        <TableCell className="font-medium text-red-600">
                          {formatCurrency(record.amount)}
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
                                href={`/dashboard/finance/cash-out/${record.id}`}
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
                  of {pagination.total} records
                </div>
                <div className="flex items-center gap-2">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => fetchCashOut(currentPage - 1)}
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
                    onClick={() => fetchCashOut(currentPage + 1)}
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
