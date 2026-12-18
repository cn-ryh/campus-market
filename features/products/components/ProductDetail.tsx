"use client";

import { Tag } from "antd";
import Link from "next/link";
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

import { useAuthSession } from "@/features/auth/session";
import type { Order } from "@/features/orders/types";

import { getProduct } from "../api";
import type { Product } from "../types";
import { PurchaseDialog } from "./PurchaseDialog";

interface ProductDetailProps {
  productId: number;
}

export function ProductDetail({ productId }: ProductDetailProps) {
  const router = useRouter();
  const user = useAuthSession();
  const isSeller = user?.role === "SELLER";
  const [product, setProduct] = useState<Product | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [reloadKey, setReloadKey] = useState(0);
  const [purchasing, setPurchasing] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);
  const validId = Number.isInteger(productId) && productId > 0;
  const displayError = validId ? error : "商品不存在";
  const displayLoading = validId && loading;

  useEffect(() => {
    if (!validId) {
      return;
    }

    const controller = new AbortController();
    let active = true;

    // 请求开始时立即切换加载状态，避免继续显示上一件商品。
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setLoading(true);
    setError(null);

    getProduct(productId, controller.signal)
      .then((result) => {
        if (active) {
          setProduct(result);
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
  }, [productId, reloadKey, validId]);

  function handleOrdered(order: Order) {
    setNotice(`下单成功，订单号 ${order.orderNo}。`);
    setReloadKey((current) => current + 1);
  }

  function handlePurchase() {
    if (!user) {
      router.push("/login");
      return;
    }

    setPurchasing(true);
  }

  return (
    <div className="space-y-5">
      <Link
        href="/"
        className="inline-flex items-center gap-2 rounded-lg px-2 py-1.5 text-sm font-medium text-slate-600 transition hover:bg-slate-100 hover:text-slate-900"
      >
        ← 返回商品列表
      </Link>

      {notice ? <Alert tone="success">{notice}</Alert> : null}

      {displayLoading ? (
        <div className="rounded-2xl border border-slate-200 bg-white shadow-sm">
          <Spinner />
        </div>
      ) : displayError || !product ? (
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <Alert tone="error" title="无法打开商品">
            {displayError || "商品不存在"}
          </Alert>
          <div className="mt-4 flex flex-wrap gap-3">
            <Button variant="secondary" size="sm" onClick={() => setReloadKey((key) => key + 1)}>
              重新加载
            </Button>
            <Link
              href="/"
              className="inline-flex min-h-8 items-center justify-center rounded-lg px-3 text-xs font-medium text-slate-600 transition hover:bg-slate-100 hover:text-slate-900"
            >
              返回列表
            </Link>
          </div>
        </div>
      ) : (
        <article className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
          <div className="border-b border-slate-200 bg-slate-50 px-5 py-6 sm:px-8">
            <div className="flex flex-wrap items-center gap-2">
              <Tag className="!m-0">{product.category}</Tag>
              <Tag
                className="!m-0"
                color={product.status === "on" ? "green" : "default"}
              >
                {product.status === "on" ? "在售" : "已下架"}
              </Tag>
            </div>
            <h1 className="mt-4 break-words text-2xl font-bold tracking-tight text-slate-950 sm:text-3xl">
              {product.title}
            </h1>
            <p className="mt-3 text-3xl font-bold text-slate-950">
              {formatCents(product.price)}
            </p>
          </div>

          <div className="grid gap-6 px-5 py-6 sm:px-8 md:grid-cols-[minmax(0,1fr)_240px]">
            <div>
              <h2 className="text-sm font-semibold text-slate-900">商品描述</h2>
              <p className="mt-2 whitespace-pre-wrap break-words text-sm leading-7 text-slate-600">
                {product.description || "卖家暂未填写商品描述。"}
              </p>
            </div>

            <dl className="space-y-3 rounded-xl bg-slate-50 p-4 text-sm">
              <div className="flex items-center justify-between gap-3">
                <dt className="text-slate-500">卖家</dt>
                <dd className="font-medium text-slate-900">{product.sellerName}</dd>
              </div>
              <div className="flex items-center justify-between gap-3">
                <dt className="text-slate-500">库存</dt>
                <dd className={product.stock === 0 ? "font-medium text-rose-600" : "font-medium text-slate-900"}>
                  {product.stock === 0 ? "缺货" : product.stock}
                </dd>
              </div>
              <div className="flex items-center justify-between gap-3">
                <dt className="text-slate-500">商品编号</dt>
                <dd className="font-mono text-slate-900">#{product.id}</dd>
              </div>
              {isSeller ? (
                <p className="rounded-lg bg-slate-100 px-3 py-2 text-xs leading-5 text-slate-500">
                  当前为卖家账号，可返回商品列表管理商品上下架。
                </p>
              ) : (
                <Button
                  className="w-full"
                  disabled={
                    product.status === "off" || product.stock === 0
                  }
                  onClick={handlePurchase}
                >
                  {!user
                    ? "登录后购买"
                    : product.status === "off"
                      ? "商品已下架"
                      : product.stock === 0
                        ? "暂时缺货"
                        : "立即购买"}
                </Button>
              )}
            </dl>
          </div>
        </article>
      )}

      {purchasing && product ? (
        <PurchaseDialog
          product={product}
          onClose={() => setPurchasing(false)}
          onOrdered={handleOrdered}
        />
      ) : null}
    </div>
  );
}
