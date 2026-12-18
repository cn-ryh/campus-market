"use client";

import { Input, Select } from "antd";
import { useState, type FormEvent } from "react";

import { Alert } from "@/components/ui/Alert";
import { Button } from "@/components/ui/Button";
import { getErrorMessage } from "@/lib/api-client";

import { createProduct } from "../api";
import {
  EMPTY_PRODUCT_FORM,
  toCreateProductInput,
  validateProductForm,
  type ProductFormErrors,
  type ProductFormValues,
} from "../validation";
import { PRODUCT_CATEGORIES, type Product } from "../types";

interface ProductFormProps {
  onCreated: (product: Product) => void | Promise<void>;
}

export function ProductForm({ onCreated }: ProductFormProps) {
  const [values, setValues] = useState<ProductFormValues>({
    ...EMPTY_PRODUCT_FORM,
  });
  const [errors, setErrors] = useState<ProductFormErrors>({});
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  function updateField<K extends keyof ProductFormValues>(
    field: K,
    value: ProductFormValues[K],
  ) {
    setValues((current) => ({ ...current, [field]: value }));
    setErrors((current) => ({ ...current, [field]: undefined }));
    setSubmitError(null);
    setSuccessMessage(null);
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const nextErrors = validateProductForm(values);
    setErrors(nextErrors);

    if (Object.keys(nextErrors).length > 0) {
      return;
    }

    setSubmitting(true);
    setSubmitError(null);
    setSuccessMessage(null);

    try {
      const product = await createProduct(toCreateProductInput(values));

      setValues({ ...EMPTY_PRODUCT_FORM });
      setErrors({});
      setSuccessMessage(`“${product.title}”发布成功，已加入商品列表。`);
      await onCreated(product);
    } catch (error) {
      setSubmitError(getErrorMessage(error));
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <section
      id="publish"
      aria-labelledby="publish-heading"
      className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6"
    >
      <div className="mb-5">
        <h2 id="publish-heading" className="text-lg font-semibold text-slate-900">
          发布商品
        </h2>
        <p className="mt-1 text-sm text-slate-500">
          价格按元填写，提交时自动转换为整数分。
        </p>
      </div>

      {successMessage ? (
        <Alert tone="success" className="mb-4">
          {successMessage}
        </Alert>
      ) : null}

      {submitError ? (
        <Alert tone="error" title="发布失败" className="mb-4">
          {submitError}
        </Alert>
      ) : null}

      <form noValidate onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label htmlFor="product-title" className="mb-1.5 block text-sm font-medium text-slate-700">
            标题
          </label>
          <Input
            id="product-title"
            name="title"
            value={values.title}
            onChange={(event) => updateField("title", event.target.value)}
            aria-invalid={Boolean(errors.title)}
            aria-describedby={errors.title ? "product-title-error" : undefined}
            status={errors.title ? "error" : undefined}
            placeholder="例如：九成新考研数学教材"
            disabled={submitting}
          />
          {errors.title ? (
            <p id="product-title-error" className="mt-1 text-xs text-rose-600">
              {errors.title}
            </p>
          ) : null}
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="product-price" className="mb-1.5 block text-sm font-medium text-slate-700">
              价格（元）
            </label>
            <Input
              id="product-price"
              name="price"
              inputMode="decimal"
              value={values.price}
              onChange={(event) => updateField("price", event.target.value)}
              aria-invalid={Boolean(errors.price)}
              aria-describedby={errors.price ? "product-price-error" : undefined}
              status={errors.price ? "error" : undefined}
              placeholder="19.90"
              disabled={submitting}
            />
            {errors.price ? (
              <p id="product-price-error" className="mt-1 text-xs text-rose-600">
                {errors.price}
              </p>
            ) : null}
          </div>

          <div>
            <label htmlFor="product-stock" className="mb-1.5 block text-sm font-medium text-slate-700">
              库存
            </label>
            <Input
              id="product-stock"
              name="stock"
              inputMode="numeric"
              value={values.stock}
              onChange={(event) => updateField("stock", event.target.value)}
              aria-invalid={Boolean(errors.stock)}
              aria-describedby={errors.stock ? "product-stock-error" : undefined}
              status={errors.stock ? "error" : undefined}
              placeholder="0~999"
              disabled={submitting}
            />
            {errors.stock ? (
              <p id="product-stock-error" className="mt-1 text-xs text-rose-600">
                {errors.stock}
              </p>
            ) : null}
          </div>
        </div>

        <div>
          <label htmlFor="product-category" className="mb-1.5 block text-sm font-medium text-slate-700">
            分类
          </label>
          <Select
            id="product-category"
            value={values.category}
            onChange={(category) => updateField("category", category)}
            aria-invalid={Boolean(errors.category)}
            status={errors.category ? "error" : undefined}
            className="w-full"
            disabled={submitting}
            options={PRODUCT_CATEGORIES.map((category) => ({
              value: category,
              label: category,
            }))}
          />
          {errors.category ? (
            <p className="mt-1 text-xs text-rose-600">{errors.category}</p>
          ) : null}
        </div>

        <div>
          <div className="mb-1.5 flex items-center justify-between gap-3">
            <label htmlFor="product-description" className="block text-sm font-medium text-slate-700">
              描述
            </label>
            <span className="text-xs text-slate-400">
              {values.description.length}/200
            </span>
          </div>
          <Input.TextArea
            id="product-description"
            name="description"
            value={values.description}
            onChange={(event) => updateField("description", event.target.value)}
            aria-invalid={Boolean(errors.description)}
            aria-describedby={
              errors.description ? "product-description-error" : undefined
            }
            status={errors.description ? "error" : undefined}
            rows={4}
            className="resize-y"
            placeholder="补充成色、规格或交易方式"
            disabled={submitting}
          />
          {errors.description ? (
            <p id="product-description-error" className="mt-1 text-xs text-rose-600">
              {errors.description}
            </p>
          ) : null}
        </div>

        <Button type="submit" disabled={submitting} className="w-full">
          {submitting ? "发布中…" : "发布商品"}
        </Button>
      </form>
    </section>
  );
}
