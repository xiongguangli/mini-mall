"use client";

import { useActionState } from "react";
import { updateOrderStatus, type AdminActionResult } from "@/actions/admin";
import { ORDER_STATUS_FLOW, type OrderStatus } from "@/lib/constants";
import type { AdminOrderStatusFormProps } from "./types";

const initialState: AdminActionResult = {};

const ACTION_LABELS: Partial<Record<OrderStatus, string>> = {
  PAID: "标记为已支付",
  SHIPPED: "发货",
  COMPLETED: "完成订单",
  CANCELLED: "取消订单（回补库存）",
};

/**
 * AdminOrderStatusForm 组件
 * 后台订单详情的状态流转按钮，只提供当前状态允许的下一步操作
 */
export function AdminOrderStatusForm({ orderId, status }: AdminOrderStatusFormProps) {
  const [state, formAction, pending] = useActionState(updateOrderStatus, initialState);
  const nextStatuses = ORDER_STATUS_FLOW[status as OrderStatus] ?? [];

  if (nextStatuses.length === 0) {
    return <p className="text-sm text-muted">订单已结束，无可用操作</p>;
  }

  return (
    <div className="flex flex-col gap-2">
      <div className="flex flex-wrap gap-2">
        {nextStatuses.map((next) => (
          <form key={next} action={formAction}>
            <input type="hidden" name="orderId" value={orderId} />
            <button
              type="submit"
              name="status"
              value={next}
              disabled={pending}
              className={`rounded-lg px-4 py-2 text-sm font-medium transition-colors disabled:opacity-60 ${
                next === "CANCELLED"
                  ? "border border-border-subtle bg-surface text-muted hover:border-red-300 hover:text-red-600"
                  : "bg-accent text-white hover:bg-accent-hover"
              }`}
            >
              {ACTION_LABELS[next] ?? next}
            </button>
          </form>
        ))}
      </div>
      {state.error && (
        <p role="alert" className="text-sm text-red-600">
          {state.error}
        </p>
      )}
    </div>
  );
}
