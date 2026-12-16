import Image from "next/image";
import { redirect } from "next/navigation";
import type { Metadata } from "next";
import { getCurrentUser } from "@/lib/auth";
import { getCartItems, summarizeCart } from "@/lib/cart";
import { formatPrice } from "@/lib/format";
import { CheckoutForm } from "@/components/CheckoutForm";

export const metadata: Metadata = { title: "确认订单" };

export default async function CheckoutPage() {
  const user = await getCurrentUser();
  if (!user) redirect("/login?redirect=/checkout");

  const items = await getCartItems(user.id);
  if (items.length === 0) redirect("/cart");

  const { totalQuantity, totalAmount } = summarizeCart(items);
  const hasStockIssue = items.some((item) => item.quantity > item.product.stock);

  return (
    <div className="mx-auto max-w-6xl px-4 py-6">
      <h1 className="mb-4 text-2xl font-bold tracking-tight">确认订单</h1>
      <div className="grid gap-6 lg:grid-cols-[1fr_320px]">
        <div className="flex flex-col gap-4">
          <section className="rounded-xl border border-border-subtle bg-surface p-5">
            <h2 className="mb-3 text-base font-semibold">收货信息（演示）</h2>
            <p className="text-sm text-muted">
              收货人：{user.name} · 本演示项目不收集真实地址，下单后即可在订单页模拟支付。
            </p>
          </section>

          <section className="rounded-xl border border-border-subtle bg-surface p-5">
            <h2 className="mb-3 text-base font-semibold">商品清单</h2>
            <ul className="flex flex-col divide-y divide-border-subtle">
              {items.map((item) => (
                <li key={item.id} className="flex items-center gap-3 py-3">
                  <div className="relative h-14 w-14 shrink-0 overflow-hidden rounded-lg bg-stone-100">
                    <Image
                      src={item.product.imageUrl}
                      alt={item.product.name}
                      fill
                      sizes="56px"
                      className="object-cover"
                    />
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="line-clamp-1 text-sm font-medium">{item.product.name}</p>
                    <p className="text-xs text-muted">
                      {formatPrice(item.product.price)} × {item.quantity}
                      {item.quantity > item.product.stock && (
                        <span className="ml-2 text-red-600">库存不足（剩 {item.product.stock}）</span>
                      )}
                    </p>
                  </div>
                  <span className="text-sm font-medium">
                    {formatPrice(item.product.price * item.quantity)}
                  </span>
                </li>
              ))}
            </ul>
          </section>
        </div>

        <aside className="h-fit rounded-xl border border-border-subtle bg-surface p-5 lg:sticky lg:top-20">
          <h2 className="mb-4 text-base font-semibold">金额</h2>
          <div className="flex flex-col gap-2 text-sm">
            <div className="flex justify-between">
              <span className="text-muted">商品件数</span>
              <span>{totalQuantity} 件</span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted">运费</span>
              <span>免运费</span>
            </div>
            <div className="my-2 h-px bg-border-subtle" />
            <div className="flex justify-between text-base font-semibold">
              <span>应付总额</span>
              <span className="text-accent">{formatPrice(totalAmount)}</span>
            </div>
          </div>
          <div className="mt-5">
            <CheckoutForm totalAmount={totalAmount} disabled={hasStockIssue} />
          </div>
          <p className="mt-3 text-xs text-muted">提交订单后库存将被占用，可在订单页支付或取消</p>
        </aside>
      </div>
    </div>
  );
}
