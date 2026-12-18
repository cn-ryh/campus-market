"use client";

import { Input, Select } from "antd";

import { Button } from "@/components/ui/Button";

import {
  PRODUCT_CATEGORIES,
  type ProductCategory,
  type ProductStatus,
} from "../types";

export interface ProductFilterValues {
  keyword: string;
  status: ProductStatus | "";
  category: ProductCategory | "";
}

interface ProductFiltersProps {
  value: ProductFilterValues;
  onChange: (next: ProductFilterValues) => void;
  onClear: () => void;
}

export function ProductFilters({
  value,
  onChange,
  onClear,
}: ProductFiltersProps) {
  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
      <div className="grid gap-3 md:grid-cols-[minmax(0,1fr)_150px_150px_auto]">
        <div>
          <label htmlFor="product-keyword" className="sr-only">
            搜索商品标题
          </label>
          <Input
            id="product-keyword"
            allowClear
            value={value.keyword}
            onChange={(event) =>
              onChange({ ...value, keyword: event.target.value })
            }
            placeholder="搜索商品标题…"
          />
        </div>

        <div>
          <label htmlFor="product-status-filter" className="sr-only">
            按状态筛选
          </label>
          <Select
            id="product-status-filter"
            value={value.status}
            onChange={(nextStatus: ProductStatus | "") =>
              onChange({ ...value, status: nextStatus })
            }
            className="w-full"
            options={[
              { value: "", label: "全部状态" },
              { value: "on", label: "在售" },
              { value: "off", label: "已下架" },
            ]}
          />
        </div>

        <div>
          <label htmlFor="product-category-filter" className="sr-only">
            按分类筛选
          </label>
          <Select
            id="product-category-filter"
            value={value.category}
            onChange={(nextCategory: ProductCategory | "") =>
              onChange({ ...value, category: nextCategory })
            }
            className="w-full"
            options={[
              { value: "", label: "全部分类" },
              ...PRODUCT_CATEGORIES.map((category) => ({
                value: category,
                label: category,
              })),
            ]}
          />
        </div>

        <Button variant="ghost" onClick={onClear} className="md:px-4">
          清空筛选
        </Button>
      </div>
    </div>
  );
}
