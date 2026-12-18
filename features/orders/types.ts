export type OrderStatus = "created" | "paid" | "cancelled";

export interface Order {
  id: number;
  orderNo: string;
  productId: number;
  productTitle: string;
  quantity: number;
  unitPrice: number;
  totalAmount: number;
  status: OrderStatus;
  createdAt: string;
  paidAt: string | null;
}
