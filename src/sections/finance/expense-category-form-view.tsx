'use client';

import * as React from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { expenseCategoryActions } from '@/lib/finance-actions';
import { routes } from '@/lib/routes';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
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
import { ArrowLeft, Loader2, Check, X } from 'lucide-react';
import { toast } from 'sonner';
import type { ExpenseCategoryFormData } from '@/types/finance';
import { useDebounce } from '@/hooks/use-debounce';

type ExpenseCategoryFormViewProps = {
  categoryId?: string;
};

export default function ExpenseCategoryFormView({
  categoryId,
}: ExpenseCategoryFormViewProps) {
  const router = useRouter();
  const isEditMode = !!categoryId;

  const [isLoading, setIsLoading] = React.useState(isEditMode);
  const [isSubmitting, setIsSubmitting] = React.useState(false);
  const [formData, setFormData] = React.useState<ExpenseCategoryFormData>({
    name: '',
    description: '',
  });
  const [nameValidation, setNameValidation] = React.useState<{
    isValid: boolean | null;
    isChecking: boolean;
    message: string;
  }>({
    isValid: null,
    isChecking: false,
    message: '',
  });

  const debounceName = useDebounce(formData.name, 800);

  const fetchCategory = React.useCallback(async () => {
    if (!isEditMode) return;

    try {
      setIsLoading(true);
      const { data, error } = await expenseCategoryActions.fetchExpenseCategory(
        categoryId!
      );

      if (error) throw error;

      if (data) {
        setFormData({
          name: data.name || '',
          description: data.description || '',
        });
      }
    } catch (error) {
      toast.error('Failed to load category', {
        description: error instanceof Error ? error.message : 'Unknown error',
      });
      router.push(routes.management.expenseCategories.list);
    } finally {
      setIsLoading(false);
    }
  }, [isEditMode, categoryId, router]);

  const checkingName = React.useCallback(async () => {
    if (debounceName.trim().length < 2) {
      setNameValidation({
        isValid: false,
        isChecking: false,
        message: 'Name must be at least 2 characters',
      });
      return;
    }

    setNameValidation({
      isValid: null,
      isChecking: true,
      message: 'Checking...',
    });

    try {
      const isUnique = await expenseCategoryActions.isNameUnique(
        debounceName,
        categoryId
      );
      setNameValidation({
        isValid: isUnique,
        isChecking: false,
        message: isUnique
          ? 'Category name is available'
          : 'Category name already exists',
      });
    } catch {
      setNameValidation({
        isValid: false,
        isChecking: false,
        message: 'Error checking name',
      });
    }
  }, [debounceName, categoryId]);

  React.useEffect(() => {
    fetchCategory();
  }, [fetchCategory]);

  React.useEffect(() => {
    checkingName();
  }, [checkingName]);

  const handleNameChange = async (value: string) => {
    setFormData((prev) => ({ ...prev, name: value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!formData.name.trim()) {
      toast.error('Validation Error', {
        description: 'Category name is required',
      });
      return;
    }

    if (nameValidation.isValid === false) {
      toast.error('Validation Error', {
        description: 'Please fix name validation errors',
      });
      return;
    }

    try {
      setIsSubmitting(true);

      if (isEditMode) {
        const { error } = await expenseCategoryActions.updateExpenseCategory(
          categoryId!,
          formData
        );

        if (error) throw error;

        toast.success('Category updated', {
          description: 'The category has been successfully updated.',
        });
      } else {
        const { error } =
          await expenseCategoryActions.createExpenseCategory(formData);

        if (error) throw error;

        toast.success('Category created', {
          description: 'The category has been successfully created.',
        });
      }

      router.push(routes.management.expenseCategories.list);
    } catch (error) {
      toast.error(
        isEditMode ? 'Failed to update category' : 'Failed to create category',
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
              <Link href={routes.management.expenseCategories.list}>
                <ArrowLeft className="h-4 w-4" />
              </Link>
            </Button>
            <PageTitle
              description={
                isEditMode
                  ? 'Edit category information'
                  : 'Add a new expense category'
              }
            >
              {isEditMode ? 'Edit Category' : 'Create Category'}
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
            <Link href={routes.management.expenseCategories.list}>
              <ArrowLeft className="h-4 w-4" />
            </Link>
          </Button>
          <PageTitle
            description={
              isEditMode
                ? 'Edit category information'
                : 'Add a new expense category'
            }
          >
            {isEditMode ? 'Edit Category' : 'Create Category'}
          </PageTitle>
        </div>
      </PageHeader>

      <PageContent>
        <form onSubmit={handleSubmit}>
          <div className="grid gap-6 lg:grid-cols-3">
            <div className="space-y-6 lg:col-span-2">
              <Card>
                <CardHeader>
                  <CardTitle>Category Information</CardTitle>
                  <CardDescription>
                    {isEditMode
                      ? 'Update the details of the category'
                      : 'Enter the basic details of the category'}
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="name">
                      Category Name <span className="text-destructive">*</span>
                    </Label>
                    <div className="relative">
                      <Input
                        id="name"
                        name="name"
                        placeholder="Enter category name"
                        value={formData.name}
                        onChange={(e) => handleNameChange(e.target.value)}
                        required
                        disabled={isSubmitting}
                        className={
                          nameValidation.isValid === false
                            ? 'border-destructive'
                            : ''
                        }
                      />
                      {nameValidation.isChecking && (
                        <div className="absolute top-1/2 right-3 -translate-y-1/2">
                          <Loader2 className="text-muted-foreground h-4 w-4 animate-spin" />
                        </div>
                      )}
                      {nameValidation.isValid === true && (
                        <div className="absolute top-1/2 right-3 -translate-y-1/2">
                          <Check className="h-4 w-4 text-green-600" />
                        </div>
                      )}
                      {nameValidation.isValid === false && (
                        <div className="absolute top-1/2 right-3 -translate-y-1/2">
                          <X className="text-destructive h-4 w-4" />
                        </div>
                      )}
                    </div>
                    {nameValidation.message && (
                      <p
                        className={`text-xs ${
                          nameValidation.isValid === false
                            ? 'text-destructive'
                            : 'text-muted-foreground'
                        }`}
                      >
                        {nameValidation.message}
                      </p>
                    )}
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="description">Description</Label>
                    <Textarea
                      id="description"
                      name="description"
                      placeholder="Enter category description"
                      value={formData.description}
                      onChange={(e) =>
                        setFormData((prev) => ({
                          ...prev,
                          description: e.target.value,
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
                    disabled={isSubmitting || nameValidation.isValid === false}
                  >
                    {isSubmitting
                      ? isEditMode
                        ? 'Updating...'
                        : 'Creating...'
                      : isEditMode
                        ? 'Update Category'
                        : 'Create Category'}
                  </Button>
                  <Button
                    type="button"
                    variant="outline"
                    className="w-full"
                    asChild
                    disabled={isSubmitting}
                  >
                    <Link href={routes.management.expenseCategories.list}>
                      Cancel
                    </Link>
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
                    Category names must be unique.
                  </p>
                  <div className="mt-4 space-y-2">
                    <div className="flex items-center gap-2">
                      <Badge
                        variant={
                          nameValidation.isValid === true
                            ? 'default'
                            : 'secondary'
                        }
                      >
                        Name
                      </Badge>
                      {nameValidation.isValid === true && (
                        <span className="text-xs text-green-600">
                          Available
                        </span>
                      )}
                      {nameValidation.isValid === false && (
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
