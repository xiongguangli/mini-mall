import { ORDER_STATUS_LABELS, type OrderStatus } from "@/lib/constants";
import type { OrderStatusBadgeProps } from "./types";

const STYLES: Record<OrderStatus, string> = {
  PENDING: "bg-amber-50 text-amber-700 border-amber-200",
  PAID: "bg-blue-50 text-blue-700 border-blue-200",
  SHIPPED: "bg-indigo-50 text-indigo-700 border-indigo-200",
  COMPLETED: "bg-emerald-50 text-emerald-700 border-emerald-200",
  CANCELLED: "bg-stone-100 text-stone-500 border-stone-200",
};

/**
 * OrderStatusBadge 组件
 * 以彩色标签展示订单状态
 */
export function OrderStatusBadge({ status }: OrderStatusBadgeProps) {
  const key = (status in STYLES ? status : "CANCELLED") as OrderStatus;
  return (
    <span
      className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-medium ${STYLES[key]}`}
    >
      {ORDER_STATUS_LABELS[key]}
    </span>
  );
}
