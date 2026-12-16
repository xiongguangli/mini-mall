"use client";

import { useState, useTransition } from "react";
import { createOrder } from "@/actions/orders";
import type { CheckoutFormProps } from "./types";

/**
 * CheckoutForm 组件
 * 结算页的「提交订单」按钮，调用 createOrder 并展示错误信息
 */
export function CheckoutForm({ totalAmount, disabled }: CheckoutFormProps) {
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    startTransition(async () => {
      const result = await createOrder();
      if (result?.error) setError(result.error);
    });
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-3">
      <button
        type="submit"
        disabled={disabled || pending || totalAmount <= 0}
        className="w-full rounded-lg bg-accent px-6 py-2.5 text-sm font-medium text-white transition-colors hover:bg-accent-hover disabled:cursor-not-allowed disabled:bg-stone-300"
      >
        {pending ? "提交中…" : "提交订单"}
      </button>
      {error && (
        <p role="alert" className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-600">
          {error}
        </p>
      )}
    </form>
  );
}
