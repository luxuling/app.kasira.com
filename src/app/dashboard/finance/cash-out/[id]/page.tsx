import CashOutDetailView from '@/sections/finance/cash-out-detail-view';

export default async function page({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  return <CashOutDetailView cashOutId={id} />;
}
