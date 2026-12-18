import { apiRequest } from "@/lib/api-client";
import type { PageResult } from "@/types/api";

import type { Order } from "./types";

export function getOrders(
  query: { page?: number; pageSize?: number } = {},
  signal?: AbortSignal,
): Promise<PageResult<Order>> {
  return apiRequest<PageResult<Order>>({
    url: "/api/orders",
    method: "GET",
    params: query,
    signal,
  });
}

export function getOrder(orderId: number, signal?: AbortSignal): Promise<Order> {
  return apiRequest<Order>({
    url: `/api/orders/${orderId}`,
    method: "GET",
    signal,
  });
}

export function createOrder(input: {
  productId: number;
  quantity: number;
}): Promise<Order> {
  return apiRequest<Order>({
    url: "/api/orders",
    method: "POST",
    data: input,
  });
}

export function cancelOrder(orderId: number): Promise<Order> {
  return apiRequest<Order>({
    url: `/api/orders/${orderId}/cancel`,
    method: "POST",
  });
}
