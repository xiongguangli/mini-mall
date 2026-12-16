import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import type { Metadata } from "next";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";
import { formatDate, formatPrice } from "@/lib/format";
import { OrderStatusBadge } from "@/components/OrderStatusBadge";
import { OrderActions } from "@/components/OrderActions";

export const metadata: Metadata = { title: "订单详情" };

type OrderDetailProps = { params: Promise<{ id: string }> };

export default async function OrderDetailPage({ params }: OrderDetailProps) {
  const { id } = await params;
  const user = await getCurrentUser();
  if (!user) redirect(`/login?redirect=/orders/${id}`);

  const order = await prisma.order.findUnique({
    where: { id },
    include: { items: true },
  });
  // Hide other users' orders behind 404
  if (!order || order.userId !== user.id) notFound();

  return (
    <div className="mx-auto max-w-4xl px-4 py-6">
      <nav className="mb-4 text-sm text-muted">
        <Link href="/orders" className="hover:text-accent">
          我的订单
        </Link>
        <span className="mx-2">/</span>
        <span className="text-foreground">订单详情</span>
      </nav>

      <div className="rounded-xl border border-border-subtle bg-surface p-5 sm:p-6">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <div className="flex items-center gap-3">
              <h1 className="text-xl font-bold tracking-tight">订单 {order.orderNo}</h1>
              <OrderStatusBadge status={order.status} />
            </div>
            <p className="mt-2 text-xs text-muted">下单时间：{formatDate(order.createdAt)}</p>
            {order.paidAt && (
              <p className="mt-1 text-xs text-muted">支付时间：{formatDate(order.paidAt)}</p>
            )}
          </div>
          <OrderActions orderId={order.id} status={order.status} />
        </div>

        <ul className="mt-5 flex flex-col divide-y divide-border-subtle border-y border-border-subtle">
          {order.items.map((item) => (
            <li key={item.id} className="flex items-center justify-between gap-3 py-3">
              <div className="min-w-0">
                <p className="text-sm font-medium">{item.productName}</p>
                <p className="text-xs text-muted">
                  {formatPrice(item.unitPrice)} × {item.quantity}
                </p>
              </div>
              <span className="shrink-0 text-sm font-medium">
                {formatPrice(item.unitPrice * item.quantity)}
              </span>
            </li>
          ))}
        </ul>

        <div className="mt-4 flex items-center justify-between">
          <span className="text-sm text-muted">订单总额</span>
          <span className="text-xl font-bold text-accent">{formatPrice(order.totalAmount)}</span>
        </div>

        {order.status === "PENDING" && (
          <p className="mt-4 rounded-lg bg-amber-50 px-3 py-2 text-xs text-amber-700">
            订单待支付，库存已为你保留。点击「模拟支付」完成付款，或取消订单释放库存。
          </p>
        )}
      </div>
    </div>
  );
}
