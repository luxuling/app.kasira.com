'use client';

import * as React from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { expenseActions } from '@/lib/finance-actions';
import { expenseCategoryActions } from '@/lib/finance-actions';
import { routes } from '@/lib/routes';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { ModalSelect } from '@/components/ui/modal-select';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import {
  PageContainer,
  PageHeader,
  PageTitle,
  PageContent,
} from '@/components/ui/page-container';
import { Badge } from '@/components/ui/badge';
import { ArrowLeft, Loader2, DollarSign } from 'lucide-react';
import { toast } from 'sonner';
import type { ExpenseFormData } from '@/types/finance';
import type { SelectOption } from '@/components/ui/modal-select';
import {
  decimalInputToNumber,
  decimalToInput,
  inputToDecimal,
} from '@/lib/utils/number-formatter';

type ExpenseFormViewProps = {
  expenseId?: string;
};

export default function ExpenseFormView({ expenseId }: ExpenseFormViewProps) {
  const router = useRouter();
  const isEditMode = !!expenseId;

  const [isLoading, setIsLoading] = React.useState(isEditMode);
  const [isSubmitting, setIsSubmitting] = React.useState(false);
  const [categories, setCategories] = React.useState<SelectOption[]>([]);
  const [categoriesLoading, setCategoriesLoading] = React.useState(false);
  const [formData, setFormData] = React.useState<ExpenseFormData>({
    category_id: '',
    amount: '0',
    notes: '',
    expense_date: new Date(),
  });
  const [dateValidation, setDateValidation] = React.useState<{
    isValid: boolean;
    message: string;
  }>({
    isValid: true,
    message: '',
  });

  const fetchCategories = React.useCallback(async () => {
    try {
      setCategoriesLoading(true);
      const { data } = await expenseCategoryActions.fetchExpenseCategories({
        per_page: 100,
      });

      if (data) {
        const options: SelectOption[] = data.map((cat) => ({
          id: cat.id,
          name: cat.name,
        }));
        setCategories(options);
      }
    } catch (error) {
      console.error('Error fetching categories:', error);
    } finally {
      setCategoriesLoading(false);
    }
  }, []);

  const fetchExpense = React.useCallback(async () => {
    if (!isEditMode) return;

    try {
      setIsLoading(true);
      const { data, error } = await expenseActions.fetchExpense(expenseId!);

      if (error) throw error;

      if (data) {
        setFormData({
          category_id: data.category_id,
          amount: decimalToInput(data.amount),
          notes: data.notes || '',
          expense_date: new Date(data.expense_date),
        });
      }
    } catch (error) {
      toast.error('Failed to load expense', {
        description: error instanceof Error ? error.message : 'Unknown error',
      });
      router.push(routes.finance.expenses.list);
    } finally {
      setIsLoading(false);
    }
  }, [isEditMode, expenseId, router]);

  React.useEffect(() => {
    fetchCategories();
    fetchExpense();
  }, [fetchCategories, fetchExpense]);

  const handleDateChange = (date: Date | undefined) => {
    if (!date) return;

    const now = new Date();
    if (date > now) {
      setDateValidation({
        isValid: false,
        message: 'Expense date cannot be in the future',
      });
    } else {
      setDateValidation({
        isValid: true,
        message: '',
      });
    }

    setFormData((prev) => ({ ...prev, expense_date: date }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!formData.category_id) {
      toast.error('Validation Error', {
        description: 'Category is required',
      });
      return;
    }

    if (!dateValidation.isValid) {
      toast.error('Validation Error', {
        description: dateValidation.message,
      });
      return;
    }

    const amount = decimalInputToNumber(formData.amount);
    if (amount <= 0) {
      toast.error('Validation Error', {
        description: 'Amount must be greater than 0',
      });
      return;
    }

    try {
      setIsSubmitting(true);

      if (isEditMode) {
        const { error } = await expenseActions.updateExpense(
          expenseId!,
          formData
        );

        if (error) throw error;

        toast.success('Expense updated', {
          description: 'The expense has been successfully updated.',
        });
      } else {
        const { error } = await expenseActions.createExpense(formData);

        if (error) throw error;

        toast.success('Expense created', {
          description: 'The expense has been successfully created.',
        });
      }

      router.push(routes.finance.expenses.list);
    } catch (error) {
      toast.error(
        isEditMode ? 'Failed to update expense' : 'Failed to create expense',
        {
          description: error instanceof Error ? error.message : 'Unknown error',
        }
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  if (isLoading) {
    return (
      <PageContainer>
        <PageHeader>
          <div className="flex items-center gap-4">
            <Button variant="ghost" size="icon" asChild>
              <Link href={routes.finance.expenses.list}>
                <ArrowLeft className="h-4 w-4" />
              </Link>
            </Button>
            <PageTitle
              description={
                isEditMode
                  ? 'Edit expense information'
                  : 'Record a new business expense'
              }
            >
              {isEditMode ? 'Edit Expense' : 'Create Expense'}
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

  return (
    <PageContainer>
      <PageHeader>
        <div className="flex items-center gap-4">
          <Button variant="ghost" size="icon" asChild>
            <Link href={routes.finance.expenses.list}>
              <ArrowLeft className="h-4 w-4" />
            </Link>
          </Button>
          <PageTitle
            description={
              isEditMode
                ? 'Edit expense information'
                : 'Record a new business expense'
            }
          >
            {isEditMode ? 'Edit Expense' : 'Create Expense'}
          </PageTitle>
        </div>
      </PageHeader>

      <PageContent>
        <form onSubmit={handleSubmit}>
          <div className="grid gap-6 lg:grid-cols-3">
            <div className="space-y-6 lg:col-span-2">
              <Card>
                <CardHeader>
                  <CardTitle>Expense Information</CardTitle>
                  <CardDescription>
                    {isEditMode
                      ? 'Update the details of the expense'
                      : 'Enter the details of the expense'}
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="category_id">
                      Category <span className="text-destructive">*</span>
                    </Label>
                    <ModalSelect
                      value={formData.category_id}
                      onValueChange={(value) =>
                        setFormData((prev) => ({ ...prev, category_id: value }))
                      }
                      options={categories}
                      placeholder="Select a category"
                      searchPlaceholder="Search categories..."
                      emptyMessage="No categories found"
                      loading={categoriesLoading}
                      disabled={isSubmitting}
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="amount">
                      Amount <span className="text-destructive">*</span>
                    </Label>
                    <div className="relative">
                      <div className="text-muted-foreground absolute top-1/2 left-3 -translate-y-1/2 text-sm">
                        Rp
                      </div>
                      <Input
                        id="amount"
                        name="amount"
                        placeholder="0.00"
                        value={formData.amount}
                        onChange={(e) =>
                          setFormData((prev) => ({
                            ...prev,
                            amount: inputToDecimal(e.target.value),
                          }))
                        }
                        required
                        disabled={isSubmitting}
                        className="pl-9"
                      />
                    </div>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="expense_date">
                      Expense Date <span className="text-destructive">*</span>
                    </Label>
                    <div className="flex gap-2">
                      <Input
                        id="expense_date"
                        name="expense_date"
                        type="date"
                        value={
                          formData.expense_date.toISOString().split('T')[0]
                        }
                        onChange={(e) => {
                          const date = e.target.value
                            ? new Date(e.target.value)
                            : undefined;
                          if (date) handleDateChange(date);
                        }}
                        required
                        disabled={isSubmitting}
                        className={
                          !dateValidation.isValid ? 'border-destructive' : ''
                        }
                      />
                    </div>
                    {!dateValidation.isValid && (
                      <p className="text-destructive text-xs">
                        {dateValidation.message}
                      </p>
                    )}
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="notes">Notes</Label>
                    <Textarea
                      id="notes"
                      name="notes"
                      placeholder="Enter expense notes (optional)"
                      value={formData.notes}
                      onChange={(e) =>
                        setFormData((prev) => ({
                          ...prev,
                          notes: e.target.value,
                        }))
                      }
                      disabled={isSubmitting}
                      rows={3}
                    />
                  </div>
                </CardContent>
              </Card>
            </div>

            <div className="space-y-6">
              <Card>
                <CardHeader>
                  <CardTitle>Actions</CardTitle>
                  <CardDescription>Save or cancel your changes</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <Button
                    type="submit"
                    className="w-full"
                    disabled={isSubmitting || !dateValidation.isValid}
                  >
                    {isSubmitting
                      ? isEditMode
                        ? 'Updating...'
                        : 'Creating...'
                      : isEditMode
                        ? 'Update Expense'
                        : 'Create Expense'}
                  </Button>
                  <Button
                    type="button"
                    variant="outline"
                    className="w-full"
                    asChild
                    disabled={isSubmitting}
                  >
                    <Link href={routes.finance.expenses.list}>Cancel</Link>
                  </Button>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>Information</CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-muted-foreground text-sm">
                    Fields marked with{' '}
                    <span className="text-destructive">*</span> are required.
                  </p>
                  <div className="mt-4 space-y-2">
                    <div className="flex items-center gap-2">
                      <Badge
                        variant={
                          dateValidation.isValid ? 'default' : 'destructive'
                        }
                      >
                        Date
                      </Badge>
                      {dateValidation.isValid ? (
                        <span className="text-xs text-green-600">Valid</span>
                      ) : (
                        <span className="text-destructive text-xs">
                          Invalid
                        </span>
                      )}
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          </div>
        </form>
      </PageContent>
    </PageContainer>
  );
}
