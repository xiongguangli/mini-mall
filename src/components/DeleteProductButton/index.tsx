"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { deleteProduct } from "@/actions/admin";
import type { DeleteProductButtonProps } from "./types";

/**
 * DeleteProductButton 组件
 * 后台商品列表中的删除按钮，二次确认后调用 deleteProduct
 */
export function DeleteProductButton({ productId, productName }: DeleteProductButtonProps) {
  const router = useRouter();
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();

  function handleDelete() {
    if (!window.confirm(`确定删除商品「${productName}」吗？此操作不可恢复。`)) return;
    setError(null);
    startTransition(async () => {
      const formData = new FormData();
      formData.set("productId", productId);
      const result = await deleteProduct({}, formData);
      if (result?.error) setError(result.error);
      else router.refresh();
    });
  }

  return (
    <>
      <button
        type="button"
        onClick={handleDelete}
        disabled={pending}
        className="text-red-600 hover:underline disabled:opacity-40"
      >
        {pending ? "删除中…" : "删除"}
      </button>
      {error && <span className="ml-2 text-xs text-red-600">{error}</span>}
    </>
  );
}
