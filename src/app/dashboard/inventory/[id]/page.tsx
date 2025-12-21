import StockHistoryView from '@/sections/inventory/history-view'

export default async function Page({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  const { id } = await params
  return (
    <StockHistoryView productId={id} />
  )
}
