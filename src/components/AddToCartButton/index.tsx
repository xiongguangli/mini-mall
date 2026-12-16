"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { addToCart } from "@/actions/cart";
import type { AddToCartButtonProps } from "./types";

/**
 * AddToCartButton 组件
 * 商品详情页的数量选择与加入购物车按钮
 */
export function AddToCartButton({ productId, stock, redirectTo }: AddToCartButtonProps) {
  const router = useRouter();
  const [quantity, setQuantity] = useState(1);
  const [message, setMessage] = useState<{ type: "error" | "success"; text: string } | null>(null);
  const [pending, startTransition] = useTransition();

  const soldOut = stock <= 0;
  const max = Math.min(stock, 99);

  function handleAdd() {
    setMessage(null);
    startTransition(async () => {
      const result = await addToCart(productId, quantity, redirectTo);
      if (result?.error) {
        setMessage({ type: "error", text: result.error });
      } else {
        setMessage({ type: "success", text: "已加入购物车" });
        router.refresh();
      }
    });
  }

  return (
    <div className="flex flex-col gap-3">
      <div className="flex items-center gap-3">
        <label htmlFor="quantity" className="text-sm text-muted">
          数量
        </label>
        <div className="flex items-center rounded-lg border border-border-subtle bg-surface">
          <button
            type="button"
            aria-label="减少数量"
            className="px-3 py-1.5 text-muted hover:text-foreground disabled:opacity-40"
            disabled={soldOut || quantity <= 1 || pending}
            onClick={() => setQuantity((q) => Math.max(1, q - 1))}
          >
            −
          </button>
          <input
            id="quantity"
            type="number"
            min={1}
            max={max || 1}
            value={quantity}
            disabled={soldOut || pending}
            onChange={(e) => {
              const n = Number(e.target.value);
              if (Number.isFinite(n)) setQuantity(Math.min(max || 1, Math.max(1, Math.floor(n))));
            }}
            className="w-12 border-x border-border-subtle bg-transparent py-1.5 text-center text-sm outline-none"
          />
          <button
            type="button"
            aria-label="增加数量"
            className="px-3 py-1.5 text-muted hover:text-foreground disabled:opacity-40"
            disabled={soldOut || quantity >= max || pending}
            onClick={() => setQuantity((q) => Math.min(max, q + 1))}
          >
            +
          </button>
        </div>
        <span className="text-sm text-muted">库存 {stock} 件</span>
      </div>
      <button
        type="button"
        onClick={handleAdd}
        disabled={soldOut || pending}
        className="rounded-lg bg-accent px-6 py-2.5 text-sm font-medium text-white transition-colors hover:bg-accent-hover disabled:cursor-not-allowed disabled:bg-stone-300"
      >
        {soldOut ? "已售罄" : pending ? "加入中…" : "加入购物车"}
      </button>
      {message && (
        <p className={`text-sm ${message.type === "error" ? "text-red-600" : "text-emerald-600"}`}>
          {message.text}
        </p>
      )}
    </div>
  );
}
