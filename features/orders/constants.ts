import type { OrderStatus } from "./types";

export const ORDER_PAGE_SIZE = 10;

export const ORDER_STATUS_LABELS: Record<OrderStatus, string> = {
  created: "待支付",
  paid: "已支付",
  cancelled: "已取消",
};

export function getOrderStatusLabel(status: string): string {
  return ORDER_STATUS_LABELS[status as OrderStatus] ?? "未知状态";
}
