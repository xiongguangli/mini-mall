"use client";

import { useActionState, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import {
  createCategory,
  deleteCategory,
  updateCategory,
  type AdminActionResult,
} from "@/actions/admin";
import type { CategoryItem, CategoryManagerProps } from "./types";

const initialState: AdminActionResult = {};

function CategoryRow({ category }: { category: CategoryItem }) {
  const router = useRouter();
  const [state, formAction, pending] = useActionState(updateCategory, initialState);
  const [deleteError, setDeleteError] = useState<string | null>(null);
  const [deleting, startDelete] = useTransition();

  function handleDelete() {
    if (!window.confirm(`确定删除分类「${category.name}」吗？`)) return;
    setDeleteError(null);
    startDelete(async () => {
      const formData = new FormData();
      formData.set("categoryId", category.id);
      const result = await deleteCategory({}, formData);
      if (result?.error) setDeleteError(result.error);
      else router.refresh();
    });
  }

  return (
    <li className="flex flex-col gap-2 py-3">
      <div className="flex flex-wrap items-center gap-2">
        <form action={formAction} className="flex flex-1 flex-wrap items-center gap-2">
          <input type="hidden" name="categoryId" value={category.id} />
          <input
            name="name"
            aria-label="分类名称"
            defaultValue={category.name}
            required
            className="input-base input-base-focus w-36"
          />
          <input
            name="slug"
            aria-label="URL 标识"
            defaultValue={category.slug}
            required
            className="input-base input-base-focus w-40 font-mono text-xs"
          />
          <button
            type="submit"
            disabled={pending}
            className="rounded-lg border border-border-subtle px-3 py-1.5 text-sm hover:border-accent hover:text-accent disabled:opacity-50"
          >
            {pending ? "保存中…" : "保存"}
          </button>
          <span className="text-xs text-muted">{category.productCount} 个商品</span>
        </form>
        <button
          type="button"
          onClick={handleDelete}
          disabled={deleting}
          className="text-sm text-red-600 hover:underline disabled:opacity-40"
        >
          {deleting ? "删除中…" : "删除"}
        </button>
      </div>
      {state.error && <p className="text-xs text-red-600">{state.error}</p>}
      {deleteError && <p className="text-xs text-red-600">{deleteError}</p>}
    </li>
  );
}

/**
 * CategoryManager 组件
 * 后台分类管理：新增分类表单 + 分类列表（行内改名/改标识/删除）
 */
export function CategoryManager({ categories }: CategoryManagerProps) {
  const [state, formAction, pending] = useActionState(createCategory, initialState);

  return (
    <div className="flex flex-col gap-5">
      <form
        action={formAction}
        className="flex flex-wrap items-end gap-2 rounded-xl border border-border-subtle bg-surface p-4"
      >
        <div className="flex flex-col gap-1">
          <label htmlFor="new-category-name" className="text-xs text-muted">
            分类名称
          </label>
          <input
            id="new-category-name"
            name="name"
            required
            placeholder="例如：运动户外"
            className="input-base input-base-focus w-40"
          />
        </div>
        <div className="flex flex-col gap-1">
          <label htmlFor="new-category-slug" className="text-xs text-muted">
            URL 标识（可选）
          </label>
          <input
            id="new-category-slug"
            name="slug"
            placeholder="自动生成"
            className="input-base input-base-focus w-40 font-mono text-xs"
          />
        </div>
        <button
          type="submit"
          disabled={pending}
          className="rounded-lg bg-accent px-4 py-2 text-sm font-medium text-white hover:bg-accent-hover disabled:opacity-60"
        >
          {pending ? "添加中…" : "新增分类"}
        </button>
        {state.error && <p className="w-full text-sm text-red-600">{state.error}</p>}
      </form>

      <div className="rounded-xl border border-border-subtle bg-surface px-4">
        {categories.length === 0 ? (
          <p className="py-8 text-center text-sm text-muted">暂无分类</p>
        ) : (
          <ul className="divide-y divide-border-subtle">
            {categories.map((c) => (
              <CategoryRow key={c.id} category={c} />
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
