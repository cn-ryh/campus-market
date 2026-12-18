"use client";

import { useMemo, useState } from "react";

import { useAuthSession } from "@/features/auth/session";

import { getProducts } from "../api";
import { PRODUCT_PAGE_SIZE } from "../constants";
import type { ProductQuery } from "../types";
import { ProductFilters, type ProductFilterValues } from "./ProductFilters";
import { ProductForm } from "./ProductForm";
import { ProductList } from "./ProductList";

const EMPTY_FILTERS: ProductFilterValues = {
  keyword: "",
  status: "",
  category: "",
};

export function ProductWorkspace() {
  const user = useAuthSession();
  const isSeller = user?.role === "SELLER";
  const [filters, setFilters] = useState<ProductFilterValues>(EMPTY_FILTERS);
  const [page, setPage] = useState(1);
  const [refreshKey, setRefreshKey] = useState(0);

  const query = useMemo<ProductQuery>(
    () => ({
      keyword: filters.keyword.trim(),
      status: filters.status,
      category: filters.category,
      page,
      pageSize: PRODUCT_PAGE_SIZE,
    }),
    [filters, page],
  );

  const filtersActive = Boolean(
    filters.keyword.trim() || filters.status || filters.category,
  );

  function handleFilterChange(next: ProductFilterValues) {
    setFilters(next);
    setPage(1);
    setRefreshKey((current) => current + 1);
  }

  function handleClearFilters() {
    setFilters(EMPTY_FILTERS);
    setPage(1);
    setRefreshKey((current) => current + 1);
  }

  async function handleProductCreated() {
    setFilters(EMPTY_FILTERS);
    setPage(1);
    setRefreshKey((current) => current + 1);

    try {
      const result = await getProducts({ page: 1, pageSize: 1 });
      setPage(Math.max(1, Math.ceil(result.total / PRODUCT_PAGE_SIZE)));
    } catch {
      setPage(1);
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <p className="text-sm font-medium text-slate-500">校园二手与文创市集</p>
        <h1 className="mt-1 text-2xl font-bold tracking-tight text-slate-950 sm:text-3xl">
          发现校园里的好物
        </h1>
        <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-600">
          {isSeller
            ? "在左侧发布闲置商品，在右侧管理商品上下架。所有金额在界面中以元展示，在接口中统一使用整数分。"
            : "浏览校园好物，使用买家账号下单与支付。所有金额在界面中以元展示，在接口中统一使用整数分。"}
        </p>
      </div>

      <div
        className={`grid items-start gap-6 ${
          isSeller ? "xl:grid-cols-[360px_minmax(0,1fr)]" : ""
        }`}
      >
        {isSeller ? <ProductForm onCreated={handleProductCreated} /> : null}

        <div className="min-w-0 space-y-4">
          <ProductFilters
            value={filters}
            onChange={handleFilterChange}
            onClear={handleClearFilters}
          />
          <ProductList
            key={refreshKey}
            query={query}
            onPageChange={setPage}
            onClearFilters={handleClearFilters}
            filtersActive={filtersActive}
          />
        </div>
      </div>
    </div>
  );
}
