import Image from "next/image";
import Link from "next/link";
import { formatPrice } from "@/lib/format";
import type { ProductCardProps } from "./types";

/**
 * ProductCard 组件
 * 在商品列表中展示单个商品的图片、分类、名称与价格
 */
export function ProductCard({ product }: ProductCardProps) {
  const soldOut = product.stock <= 0;
  return (
    <Link
      href={`/products/${product.slug}`}
      className="group flex flex-col overflow-hidden rounded-xl border border-border-subtle bg-surface transition-shadow hover:shadow-md"
    >
      <div className="relative aspect-square overflow-hidden bg-stone-100">
        <Image
          src={product.imageUrl}
          alt={product.name}
          fill
          sizes="(max-width: 640px) 50vw, 25vw"
          className="object-cover transition-transform duration-300 group-hover:scale-105"
        />
        {soldOut && (
          <span className="absolute left-2 top-2 rounded bg-stone-900/80 px-2 py-0.5 text-xs text-white">
            已售罄
          </span>
        )}
      </div>
      <div className="flex flex-1 flex-col gap-1 p-3">
        <span className="text-xs text-muted">{product.category.name}</span>
        <span className="line-clamp-2 text-sm font-medium">{product.name}</span>
        <span className="mt-auto pt-2 text-base font-semibold text-accent">
          {formatPrice(product.price)}
        </span>
      </div>
    </Link>
  );
}
