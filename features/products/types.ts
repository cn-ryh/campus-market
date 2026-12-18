export const PRODUCT_CATEGORIES = ["数码", "图书", "服饰", "食品", "文具"] as const;

export type ProductCategory = (typeof PRODUCT_CATEGORIES)[number];
export type ProductStatus = "on" | "off";

export interface Product {
  id: number;
  title: string;
  price: number;
  stock: number;
  category: ProductCategory;
  status: ProductStatus;
  sellerName: string;
  description: string;
}

export interface CreateProductInput {
  title: string;
  price: number;
  stock: number;
  category: ProductCategory;
  description: string;
}

export interface ProductQuery {
  keyword?: string;
  status?: ProductStatus | "";
  category?: ProductCategory | "";
  page?: number;
  pageSize?: number;
}
