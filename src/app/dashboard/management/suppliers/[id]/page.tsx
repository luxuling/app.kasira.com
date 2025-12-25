import SupplierDetailView from "@/sections/supplier/detail-view";

export default async function Page({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  const { id } = await params
  return (
    <SupplierDetailView supplierId={id} />
  )
}