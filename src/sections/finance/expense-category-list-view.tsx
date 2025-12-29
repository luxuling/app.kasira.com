'use client';

import * as React from 'react';
import Link from 'next/link';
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
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import {
  Plus,
  Search,
  Pencil,
  Trash2,
  ChevronLeft,
  ChevronRight,
} from 'lucide-react';
import { toast } from 'sonner';
import { useConfirm } from '@/components/ui/confirm-dialog';
import type {
  ExpenseCategory,
  ExpenseCategoryListFilters,
} from '@/types/finance';
import { useDebounce } from '@/hooks/use-debounce';
import { formatDate } from '@/lib/utils';

export default function ExpenseCategoryListView() {
  const { confirm } = useConfirm();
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
  const [filters, setFilters] = React.useState<ExpenseCategoryListFilters>({
    search: '',
    page: 1,
    per_page: 10,
  });
  const [currentPage, setCurrentPage] = React.useState(1);
  const searchDebounce = useDebounce(inputSearch, 800);

  const fetchCategories = React.useCallback(
    async (page?: number) => {
      try {
        setLoading(true);
        const pageNum = page || filters.page || 1;
        const updatedFilters = { ...filters, page: pageNum };

        const {
          data,
          pagination: pagData,
          error,
        } = await expenseCategoryActions.fetchExpenseCategories(updatedFilters);

        if (error) throw error;
        setCategories(data || []);
        setPagination(pagData);

        if (page !== undefined) {
          setFilters((prev) => ({ ...prev, page }));
          setCurrentPage(pageNum);
        }
      } catch (error) {
        toast.error('Failed to load expense categories', {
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
    }));
  }, [searchDebounce]);

  React.useEffect(() => {
    fetchCategories();
  }, [fetchCategories]);

  const handleDelete = async (id: string, categoryName: string) => {
    const confirmed = await confirm({
      title: 'Delete Expense Category?',
      description: `This will permanently delete "${categoryName}". This action cannot be undone.`,
      confirmText: 'Delete',
      cancelText: 'Cancel',
      variant: 'destructive',
    });

    if (!confirmed) return;

    try {
      const { error, usageCount } =
        await expenseCategoryActions.deleteExpenseCategory(id);

      if (error) {
        if (usageCount && usageCount > 0) {
          toast.error('Cannot Delete Category', {
            description: `This category is used by ${usageCount} expense(s). Please delete or reassign the expenses first.`,
          });
          return;
        }
        throw error;
      }

      toast.success('Category deleted', {
        description: `"${categoryName}" has been permanently deleted.`,
      });

      await fetchCategories(currentPage);

      if (pagination && categories.length === 1 && currentPage > 1) {
        await fetchCategories(currentPage - 1);
      }
    } catch (error) {
      console.error(error);
      toast.error('Failed to delete category', {
        description: error instanceof Error ? error.message : 'Unknown error',
      });
    }
  };

  return (
    <PageContainer>
      <PageHeader>
        <PageTitle description="Manage expense categories for better tracking">
          Expense Categories
        </PageTitle>
        <Button asChild>
          <Link href={routes.management.expenseCategories.create}>
            <Plus className="mr-2 h-4 w-4" />
            Add Category
          </Link>
        </Button>
      </PageHeader>

      <PageContent>
        <Card>
          <CardHeader>
            <CardTitle>All Expense Categories</CardTitle>
            <CardDescription>
              Manage and organize your expense categories
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="mb-4">
              <div className="relative">
                <Search className="text-muted-foreground absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2" />
                <Input
                  placeholder="Search categories..."
                  value={inputSearch}
                  onChange={(e) => setInputSearch(e.target.value)}
                  className="pl-9"
                />
              </div>
            </div>

            <div className="rounded-md border">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Name</TableHead>
                    <TableHead>Description</TableHead>
                    <TableHead>Created At</TableHead>
                    <TableHead className="w-[70px]" />
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {loading ? (
                    <TableRow>
                      <TableCell colSpan={4} className="text-center">
                        Loading categories...
                      </TableCell>
                    </TableRow>
                  ) : categories.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={4} className="text-center">
                        {filters.search
                          ? 'No categories found matching your search.'
                          : 'No expense categories yet.'}
                      </TableCell>
                    </TableRow>
                  ) : (
                    categories.map((category) => (
                      <TableRow key={category.id}>
                        <TableCell className="font-medium">
                          {category.name}
                        </TableCell>
                        <TableCell>{category.description || '-'}</TableCell>
                        <TableCell>{formatDate(category.created_at)}</TableCell>
                        <TableCell>
                          <DropdownMenu>
                            <DropdownMenuTrigger asChild>
                              <Button variant="ghost" size="icon">
                                <Pencil className="h-4 w-4" />
                              </Button>
                            </DropdownMenuTrigger>
                            <DropdownMenuContent align="end">
                              <DropdownMenuLabel>Actions</DropdownMenuLabel>
                              <DropdownMenuSeparator />
                              <DropdownMenuItem asChild>
                                <Link
                                  href={routes.management.expenseCategories.edit(
                                    category.id
                                  )}
                                >
                                  <Pencil className="mr-2 h-4 w-4" />
                                  Edit
                                </Link>
                              </DropdownMenuItem>
                              <DropdownMenuSeparator />
                              <DropdownMenuItem
                                className="text-destructive"
                                onClick={() =>
                                  handleDelete(category.id, category.name)
                                }
                              >
                                <Trash2 className="mr-2 h-4 w-4" />
                                Delete
                              </DropdownMenuItem>
                            </DropdownMenuContent>
                          </DropdownMenu>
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
                  of {pagination.total} categories
                </div>
                <div className="flex items-center gap-2">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => fetchCategories(currentPage - 1)}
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
                    onClick={() => fetchCategories(currentPage + 1)}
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
      </PageContent>
    </PageContainer>
  );
}
