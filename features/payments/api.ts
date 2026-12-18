import { apiRequest } from "@/lib/api-client";

import type { Payment, PaymentMethod } from "./types";

export function createPayment(input: {
  orderId: number;
  method: PaymentMethod;
}): Promise<Payment> {
  return apiRequest<Payment>({
    url: "/api/payments",
    method: "POST",
    data: input,
  });
}

export function getPayment(
  paymentId: string,
  signal?: AbortSignal,
): Promise<Payment> {
  return apiRequest<Payment>({
    url: `/api/payments/${encodeURIComponent(paymentId)}`,
    method: "GET",
    signal,
  });
}
