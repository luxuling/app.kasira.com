'use client';

import * as React from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { expenseActions } from '@/lib/finance-actions';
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
import {
  ArrowLeft,
  Loader2,
  CreditCard,
  Calendar as CalendarIcon,
  Pencil,
  Trash2,
  Tag as TagIcon,
} from 'lucide-react';
import { toast } from 'sonner';
import { formatCurrency, formatDate, formatDateTime } from '@/lib/utils';
import type { ExpenseWithCategory } from '@/types/finance';
import { useConfirm } from '@/components/ui/confirm-dialog';
import { routes } from '@/lib/routes';

type ExpenseDetailViewProps = {
  expenseId: string;
};

export default function ExpenseDetailView({
  expenseId,
}: ExpenseDetailViewProps) {
  const router = useRouter();
  const { confirm } = useConfirm();
  const [loading, setLoading] = React.useState(true);
  const [expense, setExpense] = React.useState<ExpenseWithCategory | null>(
    null
  );

  const fetchExpense = React.useCallback(async () => {
    try {
      setLoading(true);
      const { data, error } = await expenseActions.fetchExpense(expenseId);

      if (error) throw error;

      if (data) {
        setExpense(data);
      }
    } catch (error) {
      toast.error('Failed to load expense', {
        description: error instanceof Error ? error.message : 'Unknown error',
      });
      router.push('/dashboard/finance/expenses');
    } finally {
      setLoading(false);
    }
  }, [expenseId, router]);

  React.useEffect(() => {
    fetchExpense();
  }, [fetchExpense]);

  const handleDelete = async () => {
    const confirmed = await confirm({
      title: 'Delete Expense?',
      description: `This will permanently delete expense "${expense?.code}". This action cannot be undone.`,
      confirmText: 'Delete',
      cancelText: 'Cancel',
      variant: 'destructive',
    });

    if (!confirmed) return;

    try {
      const { error } = await expenseActions.deleteExpense(expenseId);

      if (error) throw error;

      toast.success('Expense deleted', {
        description: `"${expense?.code}" has been permanently deleted.`,
      });

      router.push(routes.finance.expenses.list);
    } catch (error) {
      console.error(error);
      toast.error('Failed to delete expense', {
        description: error instanceof Error ? error.message : 'Unknown error',
      });
    }
  };

  if (loading) {
    return (
      <PageContainer>
        <PageHeader>
          <div className="flex items-center gap-4">
            <Button variant="ghost" size="icon" asChild>
              <Link href="/dashboard/finance/expenses">
                <ArrowLeft className="h-4 w-4" />
              </Link>
            </Button>
            <PageTitle description="View expense details">
              Expense Details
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

  if (!expense) {
    return null;
  }

  return (
    <PageContainer>
      <PageHeader>
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4">
            <Button variant="ghost" size="icon" asChild>
              <Link href="/dashboard/finance/expenses">
                <ArrowLeft className="h-4 w-4" />
              </Link>
            </Button>
            <PageTitle description={`Expense ${expense.code}`}>
              Expense Details
            </PageTitle>
          </div>
        </div>
      </PageHeader>

      <PageContent>
        <div className="grid gap-6 lg:grid-cols-3">
          <div className="space-y-6 lg:col-span-2">
            <Card>
              <CardHeader>
                <CardTitle>Expense Information</CardTitle>
                <CardDescription>
                  Details about this expense record
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <label className="text-muted-foreground text-sm">
                      Code
                    </label>
                    <div className="mt-1 flex items-center gap-2">
                      <CreditCard className="text-muted-foreground h-4 w-4" />
                      <span className="font-medium">{expense.code}</span>
                    </div>
                  </div>
                  <div>
                    <label className="text-muted-foreground text-sm">
                      Expense Date
                    </label>
                    <div className="mt-1 flex items-center gap-2">
                      <CalendarIcon className="text-muted-foreground h-4 w-4" />
                      <span className="font-medium">
                        {formatDate(expense.expense_date)}
                      </span>
                    </div>
                  </div>
                  <div>
                    <label className="text-muted-foreground text-sm">
                      Category
                    </label>
                    <div className="mt-1 flex items-center gap-2">
                      <TagIcon className="text-muted-foreground h-4 w-4" />
                      <span className="font-medium">
                        {expense.expense_categories?.name || '-'}
                      </span>
                    </div>
                  </div>
                  <div>
                    <label className="text-muted-foreground text-sm">
                      Amount
                    </label>
                    <div className="mt-1 font-semibold">
                      {formatCurrency(expense.amount)}
                    </div>
                  </div>
                </div>

                <div className="space-y-2 border-t pt-4">
                  <label className="text-muted-foreground text-sm">Notes</label>
                  <div className="text-sm">
                    {expense.notes ? (
                      <p>{expense.notes}</p>
                    ) : (
                      <span className="text-muted-foreground">No notes</span>
                    )}
                  </div>
                </div>

                <div className="space-y-2 border-t pt-4">
                  <label className="text-muted-foreground text-sm">
                    Created At
                  </label>
                  <div className="text-sm">
                    {formatDateTime(expense.created_at)}
                  </div>
                </div>
              </CardContent>
            </Card>

            {expense.expense_categories?.description && (
              <Card>
                <CardHeader>
                  <CardTitle>Category Description</CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-sm">
                    {expense.expense_categories.description}
                  </p>
                </CardContent>
              </Card>
            )}
          </div>

          <div className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>Quick Actions</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <Button asChild className="w-full" variant="outline">
                  <Link href={routes.finance.expenses.edit(expense.id)}>
                    <Pencil className="mr-2 h-4 w-4" />
                    Edit Expense
                  </Link>
                </Button>
                <Button
                  variant="destructive"
                  className="w-full"
                  onClick={handleDelete}
                >
                  <Trash2 className="mr-2 h-4 w-4" />
                  Delete Expense
                </Button>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Summary</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-muted-foreground text-sm">
                    Total Amount
                  </span>
                  <span className="font-semibold">
                    {formatCurrency(expense.amount)}
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-muted-foreground text-sm">
                    Category
                  </span>
                  <span className="font-medium">
                    {expense.expense_categories?.name || '-'}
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
