import ExpenseFormView from '@/sections/finance/expense-form-view';

export default async function page({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  return <ExpenseFormView expenseId={id} />;
}
