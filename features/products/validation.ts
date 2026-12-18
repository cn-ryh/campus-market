import { yuanToCents } from "@/lib/money";

import {
  PRODUCT_CATEGORIES,
  type CreateProductInput,
  type ProductCategory,
} from "./types";

export interface ProductFormValues {
  title: string;
  price: string;
  stock: string;
  category: ProductCategory;
  description: string;
}

export type ProductFormErrors = Partial<Record<keyof ProductFormValues, string>>;

export const EMPTY_PRODUCT_FORM: ProductFormValues = {
  title: "",
  price: "",
  stock: "",
  category: "数码",
  description: "",
};

export function validateProductForm(
  values: ProductFormValues,
): ProductFormErrors {
  const errors: ProductFormErrors = {};
  const title = values.title.trim();

  if (!title) {
    errors.title = "请输入商品标题";
  } else if (title.length > 50) {
    errors.title = "标题不能超过 50 个字符";
  }

  const price = values.price.trim();

  if (!price) {
    errors.price = "请输入价格";
  } else if (!/^\d+(?:\.\d{1,2})?$/.test(price)) {
    errors.price = "价格最多保留两位小数，例如 19.90";
  } else {
    try {
      if (yuanToCents(price) <= 0) {
        errors.price = "价格必须大于 0";
      }
    } catch (error) {
      errors.price = error instanceof Error ? error.message : "价格格式不正确";
    }
  }

  const stock = values.stock.trim();

  if (!stock) {
    errors.stock = "请输入库存";
  } else if (!/^\d+$/.test(stock)) {
    errors.stock = "库存必须是 0~999 的整数";
  } else {
    const stockNumber = Number(stock);

    if (!Number.isInteger(stockNumber) || stockNumber < 0 || stockNumber > 999) {
      errors.stock = "库存必须是 0~999 的整数";
    }
  }

  if (!PRODUCT_CATEGORIES.includes(values.category)) {
    errors.category = "请选择合法分类";
  }

  if (values.description.trim().length > 200) {
    errors.description = "描述不能超过 200 个字符";
  }

  return errors;
}

export function toCreateProductInput(
  values: ProductFormValues,
): CreateProductInput {
  return {
    title: values.title.trim(),
    price: yuanToCents(values.price),
    stock: Number(values.stock),
    category: values.category,
    description: values.description.trim(),
  };
}
