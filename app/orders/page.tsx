import type { Metadata } from "next";

import { OrderList } from "@/features/orders/components/OrderList";

export const metadata: Metadata = {
  title: "订单中心",
};

export default function OrdersPage() {
  return (
    <div className="space-y-6">
      <div>
        <p className="text-sm font-medium text-slate-500">交易记录</p>
        <h1 className="mt-1 text-2xl font-bold tracking-tight text-slate-950 sm:text-3xl">
          订单中心
        </h1>
        <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-600">
          买家可查看订单状态、金额与支付结果；待支付订单可发起支付宝或微信支付，也可取消并返还库存。
        </p>
      </div>
      <OrderList />
    </div>
  );
}
