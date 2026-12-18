import type { Metadata } from "next";

import { ProductDetail } from "@/features/products/components/ProductDetail";

export const metadata: Metadata = {
  title: "商品详情",
};

interface ProductDetailPageProps {
  params: Promise<{ id: string }>;
}

export default async function ProductDetailPage({
  params,
}: ProductDetailPageProps) {
  const { id } = await params;

  return <ProductDetail productId={Number(id)} />;
}
