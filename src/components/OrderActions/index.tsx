"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { cancelOrder, payOrder } from "@/actions/orders";
import { ORDER_STATUS } from "@/lib/constants";
import type { OrderActionsProps } from "./types";

/**
 * OrderActions 组件
 * 用户订单详情页的「模拟支付」与「取消订单」按钮（仅待支付订单显示）
 */
export function OrderActions({ orderId, status }: OrderActionsProps) {
  const router = useRouter();
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();

  if (status !== ORDER_STATUS.PENDING) return null;

  function run(action: (id: string) => Promise<{ error?: string }>) {
    setError(null);
    startTransition(async () => {
      const result = await action(orderId);
      if (result?.error) setError(result.error);
      else router.refresh();
    });
  }

  return (
    <div className="flex flex-col gap-2">
      <div className="flex gap-3">
        <button
          type="button"
          disabled={pending}
          onClick={() => run(payOrder)}
          className="rounded-lg bg-accent px-5 py-2 text-sm font-medium text-white transition-colors hover:bg-accent-hover disabled:opacity-60"
        >
          {pending ? "处理中…" : "模拟支付"}
        </button>
        <button
          type="button"
          disabled={pending}
          onClick={() => run(cancelOrder)}
          className="rounded-lg border border-border-subtle bg-surface px-5 py-2 text-sm font-medium text-muted transition-colors hover:border-red-300 hover:text-red-600 disabled:opacity-60"
        >
          取消订单
        </button>
      </div>
      {error && (
        <p role="alert" className="text-sm text-red-600">
          {error}
        </p>
      )}
    </div>
  );
}
