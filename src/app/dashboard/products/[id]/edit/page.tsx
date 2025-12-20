import ProductFormView from "@/sections/product/form-view";

export default async function Page({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  const { id } = await params
  return (
    <ProductFormView productId={id} />
  )
}