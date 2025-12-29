'use client';

import * as React from 'react';
import Link from 'next/link';
import { expenseActions } from '@/lib/finance-actions';
import { expenseCategoryActions } from '@/lib/finance-actions';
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
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Calendar } from '@/components/ui/calendar';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  Search,
  Eye,
  ChevronLeft,
  ChevronRight,
  Calendar as CalendarIcon,
  X,
  Plus,
  CreditCard,
} from 'lucide-react';
import { toast } from 'sonner';
import { useDebounce } from '@/hooks/use-debounce';
import { formatCurrency, formatDate } from '@/lib/utils';
import type { Expense, ExpenseListFilters } from '@/types/finance';
import type { ExpenseCategory } from '@/types/finance';
import { dateTimeUtils } from '@/lib/utils/time';

type ExpenseWithCategory = Expense & {
  expense_categories: ExpenseCategory;
};

export default function ExpenseListView() {
  const [expenses, setExpenses] = React.useState<ExpenseWithCategory[]>([]);
  const [categories, setCategories] = React.useState<ExpenseCategory[]>([]);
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
  const [filters, setFilters] = React.useState<ExpenseListFilters>({
    search: '',
    category_id: undefined,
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

  const fetchCategories = React.useCallback(async () => {
    try {
      const { data } = await expenseCategoryActions.fetchExpenseCategories({
        per_page: 100,
      });
      setCategories(data || []);
    } catch (error) {
      console.error('Error fetching categories:', error);
    }
  }, []);

  const fetchExpenses = React.useCallback(
    async (page?: number) => {
      try {
        setLoading(true);
        const pageNum = page || filters.page || 1;
        const updatedFilters = { ...filters, page: pageNum };

        const response = await expenseActions.fetchExpenses(updatedFilters);

        if (response.error) throw response.error;
        setExpenses((response.data as ExpenseWithCategory[]) || []);
        setPagination(response.pagination);

        if (page !== undefined) {
          setFilters((prev) => ({ ...prev, page }));
          setCurrentPage(pageNum);
        }
      } catch (error) {
        toast.error('Failed to load expenses', {
          description: error instanceof Error ? error.message : 'Unknown error',
        });
      } finally {
        setLoading(false);
      }
    },
    [filters]
  );

  React.useEffect(() => {
    fetchCategories();
  }, [fetchCategories]);

  React.useEffect(() => {
    setFilters((prev) => ({
      ...prev,
      search: searchDebounce,
      page: 1,
    }));
  }, [searchDebounce]);

  React.useEffect(() => {
    fetchExpenses();
  }, [fetchExpenses]);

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
      category_id: undefined,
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
    await fetchExpenses(1);
  };

  const hasActiveFilters =
    filters.search ||
    filters.category_id ||
    filters.date_from ||
    filters.date_to;

  return (
    <PageContainer>
      <PageHeader>
        <PageTitle description="Track and manage business expenses">
          Expenses
        </PageTitle>
        <Button asChild>
          <Link href={routes.finance.expenses.create}>
            <Plus className="mr-2 h-4 w-4" />
            Add Expense
          </Link>
        </Button>
      </PageHeader>

      <PageContent>
        <Card>
          <CardHeader>
            <CardTitle>All Expenses</CardTitle>
            <CardDescription>
              View and manage your business expenses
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

                <Select
                  value={filters.category_id || 'all'}
                  onValueChange={(value) => {
                    setFilters((prev) => ({
                      ...prev,
                      category_id: value === 'all' ? undefined : value,
                      page: 1,
                    }));
                    setCurrentPage(1);
                  }}
                >
                  <SelectTrigger className="w-[200px]">
                    <SelectValue placeholder="All Categories" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Categories</SelectItem>
                    {categories.map((category) => (
                      <SelectItem key={category.id} value={category.id}>
                        {category.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>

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
                    <TableHead>Category</TableHead>
                    <TableHead>Amount</TableHead>
                    <TableHead>Notes</TableHead>
                    <TableHead className="w-[100px]"></TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {loading ? (
                    <TableRow>
                      <TableCell colSpan={6} className="py-8 text-center">
                        Loading expenses...
                      </TableCell>
                    </TableRow>
                  ) : expenses && expenses.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={6} className="py-8 text-center">
                        {hasActiveFilters
                          ? 'No expenses found matching your filters.'
                          : 'No expenses yet.'}
                      </TableCell>
                    </TableRow>
                  ) : (
                    expenses.map((expense) => (
                      <TableRow key={expense.id}>
                        <TableCell className="font-medium">
                          <div className="flex items-center gap-2">
                            <CreditCard className="text-muted-foreground h-4 w-4" />
                            <span>{expense.code}</span>
                          </div>
                        </TableCell>
                        <TableCell>
                          {formatDate(expense.expense_date)}
                        </TableCell>
                        <TableCell>
                          {expense.expense_categories?.name || '-'}
                        </TableCell>
                        <TableCell className="font-medium">
                          {formatCurrency(expense.amount)}
                        </TableCell>
                        <TableCell className="text-muted-foreground">
                          {expense.notes ? (
                            <span className="max-w-[200px] truncate">
                              {expense.notes}
                            </span>
                          ) : (
                            '-'
                          )}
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
                                href={`/dashboard/finance/expenses/${expense.id}`}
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
                  of {pagination.total} expenses
                </div>
                <div className="flex items-center gap-2">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => fetchExpenses(currentPage - 1)}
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
                    onClick={() => fetchExpenses(currentPage + 1)}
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
