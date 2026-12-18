"use client";

import { Popconfirm, Tag } from "antd";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";

import { Alert } from "@/components/ui/Alert";
import { Button } from "@/components/ui/Button";
import { Spinner } from "@/components/ui/Spinner";
import {
  getErrorMessage,
  isRequestCanceled,
} from "@/lib/api-client";
import { formatCents } from "@/lib/money";
import type { PageResult } from "@/types/api";

import { useAuthSession } from "@/features/auth/session";

import { cancelOrder, getOrders } from "../api";
import { getOrderStatusLabel, ORDER_PAGE_SIZE } from "../constants";
import type { Order } from "../types";
import { PaymentDialog } from "./PaymentDialog";

function formatDateTime(value: string | null): string {
  if (!value) {
    return "—";
  }

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return value;
  }

  return date.toLocaleString("zh-CN", { hour12: false });
}

export function OrderList() {
  const router = useRouter();
  const user = useAuthSession();
  const isBuyer = user?.role === "BUYER";
  const [data, setData] = useState<PageResult<Order> | null>(null);
  const [page, setPage] = useState(1);
  const [reloadKey, setReloadKey] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);
  const [cancellingId, setCancellingId] = useState<number | null>(null);
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);

  useEffect(() => {
    if (!isBuyer) {
      return;
    }

    const controller = new AbortController();
    let active = true;

    // 翻页或刷新时先显示加载态，避免短暂展示旧订单。
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setLoading(true);
    setError(null);

    getOrders({ page, pageSize: ORDER_PAGE_SIZE }, controller.signal)
      .then((result) => {
        if (active) {
          setData(result);
        }
      })
      .catch((requestError: unknown) => {
        if (active && !isRequestCanceled(requestError)) {
          setError(getErrorMessage(requestError));
        }
      })
      .finally(() => {
        if (active) {
          setLoading(false);
        }
      });

    return () => {
      active = false;
      controller.abort();
    };
  }, [isBuyer, page, reloadKey]);

  function handlePaid(order: Order) {
    setNotice(`订单 ${order.orderNo} 支付成功。`);
    setData((current) =>
      current
        ? {
            ...current,
            items: current.items.map((item) =>
              item.id === order.id
                ? { ...item, status: "paid", paidAt: new Date().toISOString() }
                : item,
            ),
          }
        : current,
    );
    setReloadKey((current) => current + 1);
  }

  async function handleCancel(order: Order) {
    if (cancellingId === order.id) {
      return;
    }

    setCancellingId(order.id);
    setActionError(null);
    setNotice(null);

    try {
      const updated = await cancelOrder(order.id);

      setData((current) =>
        current
          ? {
              ...current,
              items: current.items.map((item) =>
                item.id === updated.id
                  ? { ...item, status: updated.status }
                  : item,
              ),
            }
          : current,
      );
      setNotice(`订单 ${order.orderNo} 已取消，占用库存已返还。`);
    } catch (requestError) {
      setActionError(getErrorMessage(requestError));
    } finally {
      setCancellingId(null);
    }
  }

  if (!user) {
    return (
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <Alert tone="info" title="请先登录">
          登录买家账号后即可查看订单与支付记录。
        </Alert>
        <div className="mt-4">
          <Button onClick={() => router.push("/login")}>去登录</Button>
        </div>
      </div>
    );
  }

  if (!isBuyer) {
    return (
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <Alert tone="warning" title="仅买家账号可查看订单">
          当前登录的是卖家账号，请返回商品市集管理商品。
        </Alert>
        <div className="mt-4">
          <Button variant="secondary" onClick={() => router.push("/")}>
            返回商品市集
          </Button>
        </div>
      </div>
    );
  }

  const total = data?.total ?? 0;
  const totalPages = Math.max(1, Math.ceil(total / ORDER_PAGE_SIZE));

  return (
    <section aria-labelledby="orders-heading" className="space-y-4">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h2 id="orders-heading" className="text-lg font-semibold text-slate-900">
            我的订单
          </h2>
          <p className="mt-1 text-sm text-slate-500">共 {total} 笔订单</p>
        </div>
        <p className="text-xs text-slate-400">
          第 {page} / {totalPages} 页
        </p>
      </div>

      {notice ? <Alert tone="success">{notice}</Alert> : null}
      {actionError ? (
        <Alert tone="error" title="操作失败">
          {actionError}
        </Alert>
      ) : null}

      {loading ? (
        <div className="rounded-2xl border border-slate-200 bg-white shadow-sm">
          <Spinner />
        </div>
      ) : error ? (
        <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
          <Alert tone="error" title="订单加载失败">
            {error}
          </Alert>
          <Button
            variant="secondary"
            size="sm"
            className="mt-3"
            onClick={() => setReloadKey((current) => current + 1)}
          >
            重新加载
          </Button>
        </div>
      ) : !data || data.items.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-300 bg-white px-6 py-12 text-center">
          <p className="font-medium text-slate-800">还没有订单</p>
          <p className="mt-1 text-sm text-slate-500">去商品列表选购后，订单会出现在这里。</p>
        </div>
      ) : (
        <>
          <div className="space-y-3">
            {data.items.map((order) => {
              const statusLabel = getOrderStatusLabel(order.status);

              return (
                <article
                  key={order.id}
                  className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-5"
                >
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div className="min-w-0">
                      <p className="break-all font-mono text-xs text-slate-500">
                        {order.orderNo}
                      </p>
                      <h3 className="mt-1 line-clamp-2 break-words font-semibold text-slate-900">
                        {order.productTitle}
                      </h3>
                    </div>
                    <Tag
                      className="!m-0"
                      color={
                        order.status === "paid"
                          ? "green"
                          : order.status === "cancelled"
                            ? "default"
                            : "orange"
                      }
                    >
                      {statusLabel}
                    </Tag>
                  </div>

                  <dl className="mt-4 grid grid-cols-2 gap-3 rounded-xl bg-slate-50 p-4 text-sm sm:grid-cols-4">
                    <div>
                      <dt className="text-slate-500">数量</dt>
                      <dd className="mt-1 font-medium text-slate-900">
                        {order.quantity}
                      </dd>
                    </div>
                    <div>
                      <dt className="text-slate-500">单价</dt>
                      <dd className="mt-1 font-medium text-slate-900">
                        {formatCents(order.unitPrice)}
                      </dd>
                    </div>
                    <div>
                      <dt className="text-slate-500">总金额</dt>
                      <dd className="mt-1 font-semibold text-slate-950">
                        {formatCents(order.totalAmount)}
                      </dd>
                    </div>
                    <div>
                      <dt className="text-slate-500">下单时间</dt>
                      <dd className="mt-1 text-slate-900">
                        {formatDateTime(order.createdAt)}
                      </dd>
                    </div>
                  </dl>

                  <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
                    <p className="text-xs text-slate-400">
                      {order.status === "paid" && order.paidAt
                        ? `支付时间：${formatDateTime(order.paidAt)}`
                        : order.status === "cancelled"
                          ? "订单已取消，库存已返还"
                          : "订单尚未支付"}
                    </p>
                    <div className="flex flex-wrap items-center gap-2">
                      {order.status === "created" ? (
                        <>
                          <Popconfirm
                            title="确认取消该订单？"
                            description="取消后将返还占用库存。"
                            okText="确认取消"
                            cancelText="再想想"
                            okButtonProps={{
                              danger: true,
                              loading: cancellingId === order.id,
                            }}
                            onConfirm={() => void handleCancel(order)}
                          >
                            <Button
                              size="sm"
                              variant="secondary"
                              disabled={cancellingId === order.id}
                            >
                              {cancellingId === order.id
                                ? "取消中…"
                                : "取消订单"}
                            </Button>
                          </Popconfirm>
                          <Button
                            size="sm"
                            onClick={() => {
                              setNotice(null);
                              setActionError(null);
                              setSelectedOrder(order);
                            }}
                          >
                            去支付
                          </Button>
                        </>
                      ) : (
                        <Button size="sm" variant="secondary" disabled>
                          {order.status === "cancelled" ? "已取消" : "已支付"}
                        </Button>
                      )}
                    </div>
                  </div>
                </article>
              );
            })}
          </div>

          <div className="flex items-center justify-between gap-3 rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm">
            <Button
              variant="secondary"
              size="sm"
              disabled={page <= 1}
              onClick={() => setPage((current) => current - 1)}
            >
              上一页
            </Button>
            <span className="text-slate-500">
              {page} / {totalPages}
            </span>
            <Button
              variant="secondary"
              size="sm"
              disabled={page >= totalPages}
              onClick={() => setPage((current) => current + 1)}
            >
              下一页
            </Button>
          </div>
        </>
      )}

      {selectedOrder ? (
        <PaymentDialog
          order={selectedOrder}
          onClose={() => setSelectedOrder(null)}
          onPaid={handlePaid}
        />
      ) : null}
    </section>
  );
}
