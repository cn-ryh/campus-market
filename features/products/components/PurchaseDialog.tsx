"use client";

import { useState, type FormEvent } from "react";

import { Alert } from "@/components/ui/Alert";
import { Button } from "@/components/ui/Button";
import { Dialog } from "@/components/ui/Dialog";
import { getErrorMessage } from "@/lib/api-client";
import { calculateTotalCents, formatCents } from "@/lib/money";

import { createOrder } from "@/features/orders/api";
import type { Order } from "@/features/orders/types";

import type { Product } from "../types";

interface PurchaseDialogProps {
  product: Product;
  onClose: () => void;
  onOrdered: (order: Order) => void;
}

export function PurchaseDialog({
  product,
  onClose,
  onOrdered,
}: PurchaseDialogProps) {
  const [quantity, setQuantity] = useState("1");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const quantityNumber = Number(quantity);
  let estimatedTotal: string | null = null;

  if (/^\d+$/.test(quantity) && quantityNumber > 0) {
    try {
      estimatedTotal = formatCents(
        calculateTotalCents(product.price, quantityNumber),
      );
    } catch {
      estimatedTotal = null;
    }
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (!/^\d+$/.test(quantity) || !Number.isInteger(quantityNumber) || quantityNumber <= 0) {
      setError("购买数量必须是正整数");
      return;
    }

    setSubmitting(true);
    setError(null);

    try {
      const order = await createOrder({
        productId: product.id,
        quantity: quantityNumber,
      });

      setSubmitting(false);
      onOrdered(order);
      onClose();
    } catch (submitError) {
      setError(getErrorMessage(submitError));
      setSubmitting(false);
    }
  }

  return (
    <Dialog
      open
      title="确认购买"
      description={product.title}
      onClose={onClose}
      footer={
        <>
          <Button variant="secondary" onClick={onClose} disabled={submitting}>
            取消
          </Button>
          <Button type="submit" form="purchase-form" disabled={submitting}>
            {submitting ? "提交中…" : "提交订单"}
          </Button>
        </>
      }
    >
      {error ? (
        <Alert tone="error" title="下单失败" className="mb-4">
          {error}
        </Alert>
      ) : null}

      <form id="purchase-form" noValidate onSubmit={handleSubmit} className="space-y-4">
        <dl className="grid grid-cols-2 gap-3 rounded-xl bg-slate-50 p-4 text-sm">
          <div>
            <dt className="text-slate-500">单价</dt>
            <dd className="mt-1 font-semibold">{formatCents(product.price)}</dd>
          </div>
          <div>
            <dt className="text-slate-500">当前库存</dt>
            <dd className="mt-1 font-semibold">{product.stock}</dd>
          </div>
        </dl>

        <div>
          <label htmlFor="purchase-quantity" className="mb-1.5 block text-sm font-medium text-slate-700">
            购买数量
          </label>
          <input
            id="purchase-quantity"
            type="text"
            inputMode="numeric"
            value={quantity}
            onChange={(event) => {
              setQuantity(event.target.value);
              setError(null);
            }}
            aria-invalid={Boolean(error)}
            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none transition focus:border-slate-500 focus:ring-2 focus:ring-slate-200"
            disabled={submitting}
          />
          <p className="mt-1 text-xs text-slate-500">
            库存不足或商品已下架时，将展示服务端返回的具体原因。
          </p>
        </div>

        <div className="flex items-center justify-between border-t border-slate-200 pt-4 text-sm">
          <span className="text-slate-500">预估总价</span>
          <span className="text-lg font-semibold text-slate-900">
            {estimatedTotal ?? "请输入有效数量"}
          </span>
        </div>
      </form>
    </Dialog>
  );
}
