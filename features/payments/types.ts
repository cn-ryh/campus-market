export type PaymentMethod = "alipay" | "wechat";
export type PaymentStatus = "processing" | "paid";

export interface Payment {
  paymentId: string;
  orderId: number;
  amount: number;
  method: PaymentMethod;
  status: PaymentStatus;
  paidAt?: string | null;
}
