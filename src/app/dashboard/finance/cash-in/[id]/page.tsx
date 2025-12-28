import CashInDetailView from '@/sections/finance/cash-in-detail-view';

export default async function page({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  return <CashInDetailView cashInId={id} />;
}
