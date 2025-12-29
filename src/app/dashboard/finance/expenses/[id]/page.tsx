import ExpenseDetailView from '@/sections/finance/expense-detail-view';

export default async function page({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  return <ExpenseDetailView expenseId={id} />;
}
