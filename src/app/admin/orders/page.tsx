import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { formatDate, formatPrice } from "@/lib/format";
import { ORDER_STATUS, ORDER_STATUS_LABELS, type OrderStatus } from "@/lib/constants";
import { OrderStatusBadge } from "@/components/OrderStatusBadge";

type AdminOrdersSearchParams = Promise<{ status?: string | string[] }>;

export default async function AdminOrdersPage({
  searchParams,
}: {
  searchParams: AdminOrdersSearchParams;
}) {
  const sp = await searchParams;
  const raw = Array.isArray(sp.status) ? sp.status[0] : sp.status;
  const statusFilter = raw && raw in ORDER_STATUS ? (raw as OrderStatus) : undefined;

  const orders = await prisma.order.findMany({
    where: statusFilter ? { status: statusFilter } : {},
    include: {
      user: { select: { name: true, email: true } },
      _count: { select: { items: true } },
    },
    orderBy: { createdAt: "desc" },
  });

  const tabs: { value?: OrderStatus; label: string }[] = [
    { label: "全部" },
    ...(Object.keys(ORDER_STATUS) as OrderStatus[]).map((s) => ({
      value: s,
      label: ORDER_STATUS_LABELS[s],
    })),
  ];

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-wrap gap-2">
        {tabs.map((tab) => {
          const active = tab.value === statusFilter;
          return (
            <Link
              key={tab.label}
              href={tab.value ? `/admin/orders?status=${tab.value}` : "/admin/orders"}
              className={`rounded-full border px-3.5 py-1.5 text-sm transition-colors ${
                active
                  ? "border-accent bg-accent text-white"
                  : "border-border-subtle bg-surface text-foreground hover:border-accent hover:text-accent"
              }`}
            >
              {tab.label}
            </Link>
          );
        })}
      </div>

      <div className="overflow-x-auto rounded-xl border border-border-subtle bg-surface">
        <table className="w-full min-w-160 text-sm">
          <thead className="border-b border-border-subtle bg-stone-50 text-left text-xs text-muted">
            <tr>
              <th className="px-4 py-3 font-medium">订单号</th>
              <th className="px-4 py-3 font-medium">用户</th>
              <th className="px-4 py-3 font-medium">商品数</th>
              <th className="px-4 py-3 font-medium">总额</th>
              <th className="px-4 py-3 font-medium">状态</th>
              <th className="px-4 py-3 font-medium">下单时间</th>
              <th className="px-4 py-3 text-right font-medium">操作</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border-subtle">
            {orders.map((order) => (
              <tr key={order.id} className="hover:bg-stone-50/60">
                <td className="px-4 py-3 font-mono text-xs">{order.orderNo}</td>
                <td className="px-4 py-3">
                  {order.user.name}
                  <span className="ml-1 text-xs text-muted">{order.user.email}</span>
                </td>
                <td className="px-4 py-3">{order._count.items}</td>
                <td className="px-4 py-3 font-medium">{formatPrice(order.totalAmount)}</td>
                <td className="px-4 py-3">
                  <OrderStatusBadge status={order.status} />
                </td>
                <td className="whitespace-nowrap px-4 py-3 text-xs text-muted">
                  {formatDate(order.createdAt)}
                </td>
                <td className="whitespace-nowrap px-4 py-3 text-right">
                  <Link href={`/admin/orders/${order.id}`} className="text-accent hover:underline">
                    详情 / 处理
                  </Link>
                </td>
              </tr>
            ))}
            {orders.length === 0 && (
              <tr>
                <td colSpan={7} className="px-4 py-10 text-center text-muted">
                  暂无订单
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
