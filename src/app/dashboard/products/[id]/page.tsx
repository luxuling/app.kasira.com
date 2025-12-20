import ProductDetailView from "@/sections/product/detail-view";

export default async function Page({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  const { id } = await params
  return (
    <ProductDetailView productId={id} />
  )
}