import Link from "next/link";
import type { CategoryFilterProps } from "./types";

function buildHref(slug: string | undefined, query?: string): string {
  const params = new URLSearchParams();
  if (query) params.set("q", query);
  if (slug) params.set("category", slug);
  const qs = params.toString();
  return qs ? `/?${qs}` : "/";
}

/**
 * CategoryFilter 组件
 * 首页顶部的分类筛选标签，点击可切换分类并保留当前搜索词
 */
export function CategoryFilter({ categories, activeSlug, query }: CategoryFilterProps) {
  const base =
    "rounded-full border px-3.5 py-1.5 text-sm transition-colors whitespace-nowrap";
  const active = `${base} border-accent bg-accent text-white`;
  const inactive = `${base} border-border-subtle bg-surface text-foreground hover:border-accent hover:text-accent`;

  return (
    <nav aria-label="商品分类" className="flex flex-wrap gap-2">
      <Link href={buildHref(undefined, query)} className={activeSlug ? inactive : active}>
        全部
      </Link>
      {categories.map((c) => (
        <Link
          key={c.id}
          href={buildHref(c.slug, query)}
          className={activeSlug === c.slug ? active : inactive}
        >
          {c.name}
        </Link>
      ))}
    </nav>
  );
}
