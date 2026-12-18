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
import type { PageResult } from "@/types/api";

import { useAuthSession } from "@/features/auth/session";
import type { Order } from "@/features/orders/types";

import { getProducts, updateProductStatus } from "../api";
import { PRODUCT_STATUS_LABELS } from "../constants";
import type { Product, ProductQuery } from "../types";
import { PurchaseDialog } from "./PurchaseDialog";

interface ProductListProps {
  query: ProductQuery;
  onPageChange: (page: number) => void;
  onClearFilters: () => void;
  filtersActive: boolean;
}

export function ProductList({
  query,
  onPageChange,
  onClearFilters,
  filtersActive,
}: ProductListProps) {
  const router = useRouter();
  const user = useAuthSession();
  const isSeller = user?.role === "SELLER";
  const [data, setData] = useState<PageResult<Product> | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [reloadKey, setReloadKey] = useState(0);
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [statusPendingId, setStatusPendingId] = useState<number | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);

  useEffect(() => {
    const controller = new AbortController();
    let active = true;

    // 查询条件变化后立即进入加载态，防止旧结果与新条件同时出现。
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setLoading(true);
    setError(null);

    getProducts(query, controller.signal)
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
  }, [query, reloadKey]);

  async function handleToggleStatus(product: Product) {
    if (statusPendingId === product.id) {
      return;
    }

    const nextStatus = product.status === "on" ? "off" : "on";
    setStatusPendingId(product.id);
    setActionError(null);
    setNotice(null);

    try {
      const updated = await updateProductStatus(product.id, nextStatus);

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
      setNotice(
        `“${product.title}”已${updated.status === "on" ? "上架" : "下架"}。`,
      );
    } catch (requestError) {
      setActionError(getErrorMessage(requestError));
    } finally {
      setStatusPendingId(null);
    }
  }

  function handleOrdered(order: Order) {
    setNotice(`下单成功，订单号 ${order.orderNo}。`);
    setActionError(null);
    setReloadKey((current) => current + 1);
  }

  function handlePurchase(product: Product) {
    if (!user) {
      router.push("/login");
      return;
    }

    setNotice(null);
    setActionError(null);
    setSelectedProduct(product);
  }

  const currentPage = data?.page ?? query.page ?? 1;
  const pageSize = data?.pageSize ?? query.pageSize ?? 8;
  const total = data?.total ?? 0;
  const totalPages = Math.max(1, Math.ceil(total / pageSize));

  return (
    <section aria-labelledby="products-heading" className="space-y-4">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h2 id="products-heading" className="text-lg font-semibold text-slate-900">
            商品列表
          </h2>
          <p className="mt-1 text-sm text-slate-500">
            共 {total} 件商品，价格统一以元展示。
          </p>
        </div>
        <p className="text-xs text-slate-400">
          第 {currentPage} / {totalPages} 页
        </p>
      </div>

      {notice ? (
        <Alert tone="success">
          {notice}
        </Alert>
      ) : null}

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
          <Alert tone="error" title="商品加载失败">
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
          <p className="font-medium text-slate-800">没有找到符合条件的商品</p>
          <p className="mt-1 text-sm text-slate-500">
            {filtersActive ? "试试更换关键词或清空筛选条件。" : "当前还没有商品。"}
          </p>
          {filtersActive ? (
            <Button variant="secondary" size="sm" className="mt-4" onClick={onClearFilters}>
              清空筛选
            </Button>
          ) : null}
        </div>
      ) : (
        <>
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
            {data.items.map((product) => {
              const isOff = product.status === "off";
              const isOutOfStock = product.stock === 0;

              return (
                <article
                  key={product.id}
                  className={`flex min-w-0 flex-col rounded-2xl border bg-white p-4 shadow-sm ${
                    isOutOfStock
                      ? "border-slate-200 opacity-75"
                      : "border-slate-200"
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <Tag className="!m-0">{product.category}</Tag>
                    <Tag
                      className="!m-0"
                      color={isOff ? "default" : "green"}
                    >
                      {PRODUCT_STATUS_LABELS[product.status]}
                    </Tag>
                  </div>
                  <Link
                    href={`/products/${product.id}`}
                    className="mt-3 line-clamp-2 break-words text-base font-semibold leading-6 text-slate-900 hover:underline"
                  >
                    {product.title}
                  </Link>

                  <p className="mt-2 line-clamp-2 min-h-10 break-words text-sm text-slate-500">
                    {product.description || "卖家暂未填写描述。"}
                  </p>

                  <div className="mt-3 flex items-end justify-between gap-3">
                    <div>
                      <p className="text-xl font-bold text-slate-950">
                        {formatCents(product.price)}
                      </p>
                      <p className="mt-0.5 text-xs text-slate-500">
                        {product.sellerName}
                      </p>
                    </div>
                    <span
                      className={`rounded-md px-2 py-1 text-xs font-medium ${
                        isOutOfStock
                          ? "bg-rose-50 text-rose-700"
                          : "bg-slate-100 text-slate-600"
                      }`}
                    >
                      {isOutOfStock ? "缺货" : `库存 ${product.stock}`}
                    </span>
                  </div>

                  <div className="mt-4 border-t border-slate-100 pt-4">
                    {isSeller ? (
                      <Button
                        variant="secondary"
                        size="sm"
                        className="w-full"
                        disabled={statusPendingId === product.id}
                        onClick={() => void handleToggleStatus(product)}
                      >
                        {statusPendingId === product.id
                          ? "处理中…"
                          : product.status === "on"
                            ? "下架商品"
                            : "重新上架"}
                      </Button>
                    ) : (
                      <Button
                        size="sm"
                        className="w-full"
                        disabled={isOff || isOutOfStock}
                        onClick={() => handlePurchase(product)}
                      >
                        {isOff
                          ? "商品已下架"
                          : isOutOfStock
                            ? "暂时缺货"
                            : !user
                              ? "登录后购买"
                              : "立即购买"}
                      </Button>
                    )}
                  </div>
                </article>
              );
            })}
          </div>

          <div className="flex items-center justify-between gap-3 rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm">
            <Button
              variant="secondary"
              size="sm"
              disabled={currentPage <= 1}
              onClick={() => onPageChange(currentPage - 1)}
            >
              上一页
            </Button>
            <span className="text-slate-500">
              {currentPage} / {totalPages}
            </span>
            <Button
              variant="secondary"
              size="sm"
              disabled={currentPage >= totalPages}
              onClick={() => onPageChange(currentPage + 1)}
            >
              下一页
            </Button>
          </div>
        </>
      )}

      {selectedProduct ? (
        <PurchaseDialog
          product={selectedProduct}
          onClose={() => setSelectedProduct(null)}
          onOrdered={handleOrdered}
        />
      ) : null}
    </section>
  );
}
