import TransactionDetailView from '@/sections/transaction/detail-view';

export default async function Page({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  return <TransactionDetailView transactionId={id} />;
}
