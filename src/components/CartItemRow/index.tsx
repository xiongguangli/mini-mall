"use client";

import { useState, useTransition } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { removeCartItem, updateCartItem } from "@/actions/cart";
import { formatPrice } from "@/lib/format";
import type { CartItemRowProps } from "./types";

/**
 * CartItemRow 组件
 * 购物车中的单个条目：商品信息、数量增减、删除与小计
 */
export function CartItemRow({ item }: CartItemRowProps) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);
  const { product } = item;

  function changeQuantity(next: number) {
    if (next < 1) return;
    setError(null);
    startTransition(async () => {
      const result = await updateCartItem(item.id, next);
      if (result?.error) setError(result.error);
      else router.refresh();
    });
  }

  function handleRemove() {
    setError(null);
    startTransition(async () => {
      const result = await removeCartItem(item.id);
      if (result?.error) setError(result.error);
      else router.refresh();
    });
  }

  return (
    <div className="flex gap-3 rounded-xl border border-border-subtle bg-surface p-3 sm:gap-4 sm:p-4">
      <Link href={`/products/${product.slug}`} className="relative h-20 w-20 shrink-0 overflow-hidden rounded-lg bg-stone-100 sm:h-24 sm:w-24">
        <Image src={product.imageUrl} alt={product.name} fill sizes="96px" className="object-cover" />
      </Link>
      <div className="flex min-w-0 flex-1 flex-col gap-1">
        <div className="flex items-start justify-between gap-2">
          <Link href={`/products/${product.slug}`} className="line-clamp-2 text-sm font-medium hover:text-accent">
            {product.name}
          </Link>
          <button
            type="button"
            onClick={handleRemove}
            disabled={pending}
            className="shrink-0 text-xs text-muted hover:text-red-600 disabled:opacity-40"
          >
            删除
          </button>
        </div>
        <span className="text-xs text-muted">单价 {formatPrice(product.price)}</span>
        {item.quantity > product.stock && (
          <span className="text-xs text-red-600">库存仅剩 {product.stock} 件，请调整数量</span>
        )}
        <div className="mt-auto flex items-center justify-between gap-2 pt-2">
          <div className="flex items-center rounded-lg border border-border-subtle">
            <button
              type="button"
              aria-label="减少数量"
              onClick={() => changeQuantity(item.quantity - 1)}
              disabled={pending || item.quantity <= 1}
              className="px-2.5 py-1 text-muted hover:text-foreground disabled:opacity-40"
            >
              −
            </button>
            <span className="min-w-8 border-x border-border-subtle px-2 py-1 text-center text-sm">
              {item.quantity}
            </span>
            <button
              type="button"
              aria-label="增加数量"
              onClick={() => changeQuantity(item.quantity + 1)}
              disabled={pending || item.quantity >= product.stock}
              className="px-2.5 py-1 text-muted hover:text-foreground disabled:opacity-40"
            >
              +
            </button>
          </div>
          <span className="text-sm font-semibold text-accent">
            {formatPrice(product.price * item.quantity)}
          </span>
        </div>
        {error && <p className="text-xs text-red-600">{error}</p>}
      </div>
    </div>
  );
}
