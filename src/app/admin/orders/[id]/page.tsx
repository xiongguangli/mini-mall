import Link from "next/link";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { formatDate, formatPrice } from "@/lib/format";
import { OrderStatusBadge } from "@/components/OrderStatusBadge";
import { AdminOrderStatusForm } from "@/components/AdminOrderStatusForm";

type AdminOrderDetailProps = { params: Promise<{ id: string }> };

export default async function AdminOrderDetailPage({ params }: AdminOrderDetailProps) {
  const { id } = await params;
  const order = await prisma.order.findUnique({
    where: { id },
    include: {
      items: true,
      user: { select: { name: true, email: true } },
    },
  });
  if (!order) notFound();

  return (
    <div className="flex flex-col gap-4">
      <div>
        <Link href="/admin/orders" className="text-sm text-muted hover:text-accent">
          ← 返回订单列表
        </Link>
      </div>

      <div className="rounded-xl border border-border-subtle bg-surface p-5">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <div className="flex items-center gap-3">
              <h2 className="font-mono text-lg font-bold">{order.orderNo}</h2>
              <OrderStatusBadge status={order.status} />
            </div>
            <p className="mt-2 text-sm text-muted">
              用户：{order.user.name}（{order.user.email}）
            </p>
            <p className="mt-1 text-xs text-muted">下单时间：{formatDate(order.createdAt)}</p>
            {order.paidAt && (
              <p className="mt-1 text-xs text-muted">支付时间：{formatDate(order.paidAt)}</p>
            )}
          </div>
          <AdminOrderStatusForm orderId={order.id} status={order.status} />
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
      </div>
    </div>
  );
}
