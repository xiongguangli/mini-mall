import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { formatDate, formatPrice } from "@/lib/format";
import { ORDER_STATUS } from "@/lib/constants";
import { OrderStatusBadge } from "@/components/OrderStatusBadge";

export default async function AdminDashboardPage() {
  const [productCount, categoryCount, orderCount, pendingCount, revenue, recentOrders] =
    await Promise.all([
      prisma.product.count(),
      prisma.category.count(),
      prisma.order.count(),
      prisma.order.count({ where: { status: ORDER_STATUS.PENDING } }),
      prisma.order.aggregate({
        where: { status: { in: [ORDER_STATUS.PAID, ORDER_STATUS.SHIPPED, ORDER_STATUS.COMPLETED] } },
        _sum: { totalAmount: true },
      }),
      prisma.order.findMany({
        include: { user: { select: { name: true, email: true } } },
        orderBy: { createdAt: "desc" },
        take: 5,
      }),
    ]);

  const stats = [
    { label: "商品总数", value: String(productCount), href: "/admin/products" },
    { label: "分类总数", value: String(categoryCount), href: "/admin/categories" },
    { label: "订单总数", value: String(orderCount), href: "/admin/orders" },
    { label: "待支付订单", value: String(pendingCount), href: "/admin/orders?status=PENDING" },
    { label: "已支付销售额", value: formatPrice(revenue._sum.totalAmount ?? 0), href: "/admin/orders" },
  ];

  return (
    <div className="flex flex-col gap-6">
      <section className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
        {stats.map((s) => (
          <Link
            key={s.label}
            href={s.href}
            className="rounded-xl border border-border-subtle bg-surface p-4 transition-shadow hover:shadow-md"
          >
            <p className="text-xs text-muted">{s.label}</p>
            <p className="mt-1 text-xl font-bold">{s.value}</p>
          </Link>
        ))}
      </section>

      <section className="rounded-xl border border-border-subtle bg-surface p-5">
        <div className="mb-3 flex items-center justify-between">
          <h2 className="text-base font-semibold">最近订单</h2>
          <Link href="/admin/orders" className="text-sm text-accent hover:underline">
            查看全部
          </Link>
        </div>
        {recentOrders.length === 0 ? (
          <p className="py-6 text-center text-sm text-muted">暂无订单</p>
        ) : (
          <ul className="divide-y divide-border-subtle text-sm">
            {recentOrders.map((order) => (
              <li key={order.id}>
                <Link
                  href={`/admin/orders/${order.id}`}
                  className="flex flex-wrap items-center justify-between gap-2 py-3 hover:text-accent"
                >
                  <span className="font-mono text-xs">{order.orderNo}</span>
                  <span className="text-muted">{order.user.name}</span>
                  <OrderStatusBadge status={order.status} />
                  <span className="font-medium">{formatPrice(order.totalAmount)}</span>
                  <span className="text-xs text-muted">{formatDate(order.createdAt)}</span>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
