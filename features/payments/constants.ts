import type { PaymentMethod } from "./types";

export const PAYMENT_METHODS = [
  { value: "alipay", label: "支付宝" },
  { value: "wechat", label: "微信支付" },
] as const satisfies ReadonlyArray<{ value: PaymentMethod; label: string }>;

export const PAYMENT_MAX_POLL_ATTEMPTS = 10;
export const PAYMENT_POLL_INTERVAL_MS = 1_000;
