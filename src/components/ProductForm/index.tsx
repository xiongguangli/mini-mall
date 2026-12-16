"use client";

import { useActionState } from "react";
import Link from "next/link";
import { createProduct, updateProduct, type AdminActionResult } from "@/actions/admin";
import type { ProductFormProps } from "./types";

const initialState: AdminActionResult = {};

const inputClass = "input-base input-base-focus";

/**
 * ProductForm 组件
 * 后台新建 / 编辑商品共用的表单，价格以「元」输入并在服务端转换为「分」
 */
export function ProductForm({ mode, productId, categories, defaultValues }: ProductFormProps) {
  const isEdit = mode === "edit" && productId;
  const action = isEdit ? updateProduct.bind(null, productId) : createProduct;
  const [state, formAction, pending] = useActionState(action, initialState);

  return (
    <form action={formAction} className="flex max-w-2xl flex-col gap-4">
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="flex flex-col gap-1.5">
          <label htmlFor="name" className="text-sm font-medium">
            商品名称 *
          </label>
          <input
            id="name"
            name="name"
            required
            defaultValue={defaultValues?.name}
            className={inputClass}
            placeholder="例如：无线蓝牙耳机 Pro"
          />
        </div>
        <div className="flex flex-col gap-1.5">
          <label htmlFor="slug" className="text-sm font-medium">
            URL 标识
          </label>
          <input
            id="slug"
            name="slug"
            defaultValue={defaultValues?.slug}
            className={inputClass}
            placeholder="留空则根据名称自动生成"
          />
        </div>
      </div>

      <div className="flex flex-col gap-1.5">
        <label htmlFor="description" className="text-sm font-medium">
          商品描述 *
        </label>
        <textarea
          id="description"
          name="description"
          required
          rows={4}
          defaultValue={defaultValues?.description}
          className={`${inputClass} resize-y`}
          placeholder="简要介绍商品卖点、规格等"
        />
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        <div className="flex flex-col gap-1.5">
          <label htmlFor="price" className="text-sm font-medium">
            价格（元）*
          </label>
          <input
            id="price"
            name="price"
            type="number"
            step="0.01"
            min="0.01"
            required
            defaultValue={defaultValues?.price}
            className={inputClass}
            placeholder="99.00"
          />
        </div>
        <div className="flex flex-col gap-1.5">
          <label htmlFor="stock" className="text-sm font-medium">
            库存 *
          </label>
          <input
            id="stock"
            name="stock"
            type="number"
            step="1"
            min="0"
            required
            defaultValue={defaultValues?.stock}
            className={inputClass}
            placeholder="0"
          />
        </div>
        <div className="flex flex-col gap-1.5">
          <label htmlFor="categoryId" className="text-sm font-medium">
            分类 *
          </label>
          <select
            id="categoryId"
            name="categoryId"
            required
            defaultValue={defaultValues?.categoryId ?? ""}
            className={inputClass}
          >
            <option value="" disabled>
              请选择分类
            </option>
            {categories.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="flex flex-col gap-1.5">
        <label htmlFor="imageUrl" className="text-sm font-medium">
          图片地址 *
        </label>
        <input
          id="imageUrl"
          name="imageUrl"
          type="url"
          required
          defaultValue={defaultValues?.imageUrl}
          className={inputClass}
          placeholder="https://picsum.photos/seed/demo/600/600"
        />
      </div>

      {state.error && (
        <p role="alert" className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-600">
          {state.error}
        </p>
      )}

      <div className="flex items-center gap-3 pt-1">
        <button
          type="submit"
          disabled={pending}
          className="rounded-lg bg-accent px-5 py-2 text-sm font-medium text-white transition-colors hover:bg-accent-hover disabled:opacity-60"
        >
          {pending ? "保存中…" : isEdit ? "保存修改" : "创建商品"}
        </button>
        <Link
          href="/admin/products"
          className="rounded-lg border border-border-subtle bg-surface px-5 py-2 text-sm text-muted hover:text-foreground"
        >
          取消
        </Link>
      </div>
    </form>
  );
}
