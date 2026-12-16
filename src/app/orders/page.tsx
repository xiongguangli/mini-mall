import Link from "next/link";
import { redirect } from "next/navigation";
import type { Metadata } from "next";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";
import { formatDate, formatPrice } from "@/lib/format";
import { OrderStatusBadge } from "@/components/OrderStatusBadge";

export const metadata: Metadata = { title: "我的订单" };

export default async function OrdersPage() {
  const user = await getCurrentUser();
  if (!user) redirect("/login?redirect=/orders");

  const orders = await prisma.order.findMany({
    where: { userId: user.id },
    include: { items: true },
    orderBy: { createdAt: "desc" },
  });

  return (
    <div className="mx-auto max-w-4xl px-4 py-6">
      <h1 className="mb-4 text-2xl font-bold tracking-tight">我的订单</h1>
      {orders.length === 0 ? (
        <div className="rounded-xl border border-dashed border-border-subtle bg-surface py-16 text-center">
          <p className="text-muted">还没有订单</p>
          <Link
            href="/"
            className="mt-4 inline-block rounded-lg bg-accent px-5 py-2.5 text-sm font-medium text-white hover:bg-accent-hover"
          >
            去逛逛
          </Link>
        </div>
      ) : (
        <ul className="flex flex-col gap-3">
          {orders.map((order) => {
            const totalQuantity = order.items.reduce((s, i) => s + i.quantity, 0);
            const firstNames = order.items
              .slice(0, 2)
              .map((i) => i.productName)
              .join("、");
            return (
              <li key={order.id}>
                <Link
                  href={`/orders/${order.id}`}
                  className="block rounded-xl border border-border-subtle bg-surface p-4 transition-shadow hover:shadow-md sm:p-5"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-3">
                      <OrderStatusBadge status={order.status} />
                      <span className="font-mono text-xs text-muted">{order.orderNo}</span>
                    </div>
                    <span className="text-xs text-muted">{formatDate(order.createdAt)}</span>
                  </div>
                  <div className="mt-3 flex items-center justify-between gap-4">
                    <p className="line-clamp-1 min-w-0 text-sm text-muted">
                      {firstNames}
                      {order.items.length > 2 ? ` 等 ${totalQuantity} 件` : ` × 共 ${totalQuantity} 件`}
                    </p>
                    <span className="shrink-0 font-semibold text-accent">
                      {formatPrice(order.totalAmount)}
                    </span>
                  </div>
                </Link>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
