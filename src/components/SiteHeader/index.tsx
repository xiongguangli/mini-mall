import Link from "next/link";
import { logout } from "@/actions/auth";
import { SearchBar } from "@/components/SearchBar";
import type { SiteHeaderProps } from "./types";

/**
 * SiteHeader 组件
 * 全站顶部导航：品牌、搜索框、购物车数量、登录态与后台入口
 */
export function SiteHeader({ userName, isAdmin, cartCount }: SiteHeaderProps) {
  return (
    <header className="sticky top-0 z-30 border-b border-border-subtle bg-surface/95 backdrop-blur">
      <div className="mx-auto flex h-14 max-w-6xl items-center gap-3 px-4">
        <Link href="/" className="shrink-0 text-lg font-bold tracking-tight text-accent">
          Mini Mall
        </Link>
        <div className="flex-1">
          <SearchBar className="max-w-md" />
        </div>
        <nav className="flex shrink-0 items-center gap-2 text-sm sm:gap-4">
          <Link
            href="/cart"
            className="relative rounded-lg px-2 py-1.5 hover:text-accent"
            aria-label={`购物车，共 ${cartCount} 件`}
          >
            购物车
            {cartCount > 0 && (
              <span className="absolute -right-1 -top-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-accent px-1 text-[10px] font-medium text-white">
                {cartCount > 99 ? "99+" : cartCount}
              </span>
            )}
          </Link>
          {userName ? (
            <>
              <Link href="/orders" className="hidden px-2 py-1.5 hover:text-accent sm:inline">
                我的订单
              </Link>
              {isAdmin && (
                <Link href="/admin" className="hidden px-2 py-1.5 hover:text-accent sm:inline">
                  管理后台
                </Link>
              )}
              <span className="hidden text-muted md:inline">{userName}</span>
              <form action={logout}>
                <button type="submit" className="rounded-lg px-2 py-1.5 text-muted hover:text-accent">
                  退出
                </button>
              </form>
            </>
          ) : (
            <>
              <Link href="/login" className="rounded-lg px-2 py-1.5 hover:text-accent">
                登录
              </Link>
              <Link
                href="/register"
                className="rounded-lg bg-accent px-3 py-1.5 text-white transition-colors hover:bg-accent-hover"
              >
                注册
              </Link>
            </>
          )}
        </nav>
      </div>
    </header>
  );
}
