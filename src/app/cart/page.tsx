import Link from "next/link";
import { redirect } from "next/navigation";
import type { Metadata } from "next";
import { getCurrentUser } from "@/lib/auth";
import { getCartItems, summarizeCart } from "@/lib/cart";
import { formatPrice } from "@/lib/format";
import { CartItemRow } from "@/components/CartItemRow";

export const metadata: Metadata = { title: "购物车" };

export default async function CartPage() {
  const user = await getCurrentUser();
  if (!user) redirect("/login?redirect=/cart");

  const items = await getCartItems(user.id);
  const { totalQuantity, totalAmount } = summarizeCart(items);
  const hasStockIssue = items.some((item) => item.quantity > item.product.stock);

  if (items.length === 0) {
    return (
      <div className="mx-auto max-w-6xl px-4 py-16 text-center">
        <h1 className="text-xl font-bold">购物车是空的</h1>
        <p className="mt-2 text-sm text-muted">去挑几件喜欢的商品吧</p>
        <Link
          href="/"
          className="mt-6 inline-block rounded-lg bg-accent px-5 py-2.5 text-sm font-medium text-white hover:bg-accent-hover"
        >
          去逛逛
        </Link>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-6">
      <h1 className="mb-4 text-2xl font-bold tracking-tight">
        购物车 <span className="text-base font-normal text-muted">（{totalQuantity} 件）</span>
      </h1>
      <div className="grid gap-6 lg:grid-cols-[1fr_320px]">
        <div className="flex flex-col gap-3">
          {items.map((item) => (
            <CartItemRow key={item.id} item={item} />
          ))}
        </div>
        <aside className="h-fit rounded-xl border border-border-subtle bg-surface p-5 lg:sticky lg:top-20">
          <h2 className="mb-4 text-base font-semibold">订单摘要</h2>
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
              <span>合计</span>
              <span className="text-accent">{formatPrice(totalAmount)}</span>
            </div>
          </div>
          {hasStockIssue && (
            <p className="mt-3 text-xs text-red-600">部分商品库存不足，请先调整数量</p>
          )}
          {hasStockIssue ? (
            <span className="mt-4 block cursor-not-allowed rounded-lg bg-stone-300 px-6 py-2.5 text-center text-sm font-medium text-white">
              去结算
            </span>
          ) : (
            <Link
              href="/checkout"
              className="mt-4 block rounded-lg bg-accent px-6 py-2.5 text-center text-sm font-medium text-white transition-colors hover:bg-accent-hover"
            >
              去结算
            </Link>
          )}
        </aside>
      </div>
    </div>
  );
}
