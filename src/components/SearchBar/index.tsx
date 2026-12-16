import type { SearchBarProps } from "./types";

/**
 * SearchBar 组件
 * GET 表单式搜索框，提交后跳转到首页并带上 q 参数
 */
export function SearchBar({ defaultValue, category, className }: SearchBarProps) {
  return (
    <form action="/" method="get" role="search" className={`flex items-center gap-2 ${className ?? ""}`}>
      {category && <input type="hidden" name="category" value={category} />}
      <input
        type="search"
        name="q"
        defaultValue={defaultValue}
        placeholder="搜索商品…"
        aria-label="搜索商品"
        className="input-base input-base-focus w-full min-w-0 sm:w-64"
      />
      <button
        type="submit"
        className="shrink-0 rounded-lg bg-accent px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-accent-hover"
      >
        搜索
      </button>
    </form>
  );
}
