import type { Metadata } from "next";

import { ProductWorkspace } from "@/features/products/components/ProductWorkspace";

export const metadata: Metadata = {
  title: "商品市集",
};

export default function HomePage() {
  return <ProductWorkspace />;
}