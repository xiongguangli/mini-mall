"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const ITEMS = [
  { href: "/admin", label: "概览" },
  { href: "/admin/products", label: "商品管理" },
  { href: "/admin/categories", label: "分类管理" },
  { href: "/admin/orders", label: "订单管理" },
];

/**
 * AdminNav 组件
 * 后台管理子导航，根据当前路径高亮当前栏目
 */
export function AdminNav() {
  const pathname = usePathname();
  const isActive = (href: string) =>
    href === "/admin" ? pathname === "/admin" : pathname.startsWith(href);

  return (
    <nav aria-label="后台导航" className="flex flex-wrap gap-1 border-b border-border-subtle">
      {ITEMS.map((item) => (
        <Link
          key={item.href}
          href={item.href}
          className={`-mb-px border-b-2 px-4 py-2.5 text-sm transition-colors ${
            isActive(item.href)
              ? "border-accent font-medium text-accent"
              : "border-transparent text-muted hover:text-foreground"
          }`}
        >
          {item.label}
        </Link>
      ))}
    </nav>
  );
}
