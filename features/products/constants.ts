import type { ProductStatus } from "./types";

export const PRODUCT_PAGE_SIZE = 8;

export const PRODUCT_STATUS_LABELS: Record<ProductStatus, string> = {
  on: "在售",
  off: "已下架",
};
