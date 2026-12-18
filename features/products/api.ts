import { apiRequest } from "@/lib/api-client";
import type { PageResult } from "@/types/api";

import type {
  CreateProductInput,
  Product,
  ProductQuery,
  ProductStatus,
} from "./types";

export function getProducts(
  query: ProductQuery = {},
  signal?: AbortSignal,
): Promise<PageResult<Product>> {
  return apiRequest<PageResult<Product>>({
    url: "/api/products",
    method: "GET",
    params: query,
    signal,
  });
}

export function getProduct(
  productId: number,
  signal?: AbortSignal,
): Promise<Product> {
  return apiRequest<Product>({
    url: `/api/products/${productId}`,
    method: "GET",
    signal,
  });
}

export function createProduct(input: CreateProductInput): Promise<Product> {
  return apiRequest<Product>({
    url: "/api/products",
    method: "POST",
    data: input,
  });
}

export function updateProductStatus(
  productId: number,
  status: ProductStatus,
): Promise<{ id: number; status: ProductStatus }> {
  return apiRequest<{ id: number; status: ProductStatus }>({
    url: `/api/products/${productId}/status`,
    method: "PATCH",
    data: { status },
  });
}
