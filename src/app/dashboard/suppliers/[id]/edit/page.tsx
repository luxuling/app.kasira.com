import SupplierFormView from "@/sections/supplier/form-view";

export default async function Page({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  const { id } = await params
  return (
    <SupplierFormView supplierId={id} />
  )
}
