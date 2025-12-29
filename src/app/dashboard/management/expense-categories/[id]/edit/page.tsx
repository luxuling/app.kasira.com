import ExpenseCategoryFormView from '@/sections/finance/expense-category-form-view';

export default async function page({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  return <ExpenseCategoryFormView categoryId={id} />;
}
