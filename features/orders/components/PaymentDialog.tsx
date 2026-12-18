"use client";

import { useEffect, useRef, useState } from "react";

import { Alert } from "@/components/ui/Alert";
import { Button } from "@/components/ui/Button";
import { Dialog } from "@/components/ui/Dialog";
import { getErrorMessage } from "@/lib/api-client";
import { formatCents } from "@/lib/money";

import type { Order } from "@/features/orders/types";
import { createPayment } from "@/features/payments/api";
import { PAYMENT_METHODS } from "@/features/payments/constants";
import type { PaymentMethod } from "@/features/payments/types";
import { usePaymentPolling } from "@/features/payments/usePaymentPolling";

interface PaymentDialogProps {
  order: Order;
  onClose: () => void;
  onPaid: (order: Order) => void;
}

export function PaymentDialog({
  order,
  onClose,
  onPaid,
}: PaymentDialogProps) {
  const [method, setMethod] = useState<PaymentMethod>("alipay");
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [activePaymentId, setActivePaymentId] = useState<string | null>(null);
  const paidNotifiedRef = useRef(false);

  const {
    status,
    message,
    isPolling,
    startPolling,
  } = usePaymentPolling();

  useEffect(() => {
    if (status === "paid" && !paidNotifiedRef.current) {
      paidNotifiedRef.current = true;
      onPaid(order);
    }
  }, [onPaid, order, status]);

  async function handlePay() {
    if (submitting || isPolling || activePaymentId || status === "paid") {
      return;
    }

    setSubmitting(true);
    setSubmitError(null);

    try {
      const payment = await createPayment({
        orderId: order.id,
        method,
      });

      setActivePaymentId(payment.paymentId);
      startPolling(payment.paymentId);
    } catch (error) {
      setSubmitError(getErrorMessage(error));
    } finally {
      setSubmitting(false);
    }
  }

  const isBusy = submitting || isPolling;
  const canRetryPolling =
    Boolean(activePaymentId) && (status === "timeout" || status === "error");

  return (
    <Dialog
      open
      title="订单支付"
      description={order.orderNo}
      onClose={onClose}
      footer={
        <>
          <Button variant="secondary" onClick={onClose}>
            关闭
          </Button>
          <Button
            onClick={() => void handlePay()}
            disabled={isBusy || Boolean(activePaymentId) || status === "paid"}
          >
            {status === "paid"
              ? "支付成功"
              : isPolling
                ? "支付中…"
                : submitting
                  ? "创建支付单…"
                  : activePaymentId
                    ? "支付待确认"
                    : "确认支付"}
          </Button>
        </>
      }
    >
      <div className="mb-4 rounded-xl bg-slate-50 p-4">
        <div className="flex items-center justify-between gap-3 text-sm">
          <span className="text-slate-500">支付金额</span>
          <span className="text-xl font-bold text-slate-950">
            {formatCents(order.totalAmount)}
          </span>
        </div>
        <p className="mt-2 line-clamp-2 break-words text-sm text-slate-600">
          {order.productTitle} × {order.quantity}
        </p>
      </div>

      {submitError ? (
        <Alert tone="error" title="支付失败" className="mb-4">
          {submitError}
        </Alert>
      ) : null}

      {status === "processing" ? (
        <Alert tone="info" className="mb-4">
          支付处理中，正在确认支付结果，请勿关闭页面…
        </Alert>
      ) : null}

      {status === "paid" ? (
        <Alert tone="success" title="支付成功" className="mb-4">
          订单状态已更新为“已支付”。
        </Alert>
      ) : null}

      {status === "timeout" ? (
        <Alert tone="warning" title="支付状态未确认" className="mb-4">
          {message || "请稍后在订单列表查看支付状态。"}
        </Alert>
      ) : null}

      {status === "error" ? (
        <Alert tone="error" title="查询支付状态失败" className="mb-4">
          {message || "请稍后重试。"}
        </Alert>
      ) : null}

      {canRetryPolling ? (
        <Button
          variant="secondary"
          size="sm"
          className="mb-4"
          onClick={() => {
            if (activePaymentId) {
              startPolling(activePaymentId);
            }
          }}
        >
          重新查询支付状态
        </Button>
      ) : null}

      <fieldset disabled={isBusy || Boolean(activePaymentId) || status === "paid"}>
        <legend className="mb-2 text-sm font-medium text-slate-700">
          支付方式
        </legend>
        <div className="grid grid-cols-2 gap-3">
          {PAYMENT_METHODS.map((item) => (
            <label
              key={item.value}
              className={`flex cursor-pointer items-center gap-2 rounded-xl border px-4 py-3 text-sm transition ${
                method === item.value
                  ? "border-slate-900 bg-slate-50 text-slate-900"
                  : "border-slate-200 text-slate-600"
              } disabled:cursor-not-allowed disabled:opacity-60`}
            >
              <input
                type="radio"
                name="payment-method"
                value={item.value}
                checked={method === item.value}
                onChange={() => setMethod(item.value)}
              />
              {item.label}
            </label>
          ))}
        </div>
      </fieldset>
    </Dialog>
  );
}
