import type { Metadata } from "next";
import { getCurrentUser } from "@/lib/auth";
import { getCartCount } from "@/lib/cart";
import { ROLES } from "@/lib/constants";
import { SiteHeader } from "@/components/SiteHeader";
import "./globals.css";

export const metadata: Metadata = {
  title: {
    default: "Mini Mall — 微型商城",
    template: "%s | Mini Mall",
  },
  description: "一个基于 Next.js 的微型电商演示项目",
};

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const user = await getCurrentUser();
  const cartCount = user ? await getCartCount(user.id) : 0;

  return (
    <html lang="zh-CN" className="h-full antialiased">
      <body className="min-h-full flex flex-col">
        <SiteHeader
          userName={user?.name}
          isAdmin={user?.role === ROLES.ADMIN}
          cartCount={cartCount}
        />
        <main className="flex-1">{children}</main>
        <footer className="border-t border-border-subtle py-6 text-center text-xs text-muted">
          Mini Mall · 演示项目 · 所有支付均为模拟
        </footer>
      </body>
    </html>
  );
}
