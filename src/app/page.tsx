import Link from "next/link";
import type { Prisma } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { ProductCard } from "@/components/ProductCard";
import { CategoryFilter } from "@/components/CategoryFilter";

type HomeSearchParams = Promise<{ q?: string | string[]; category?: string | string[] }>;

function firstString(value: string | string[] | undefined): string {
  if (Array.isArray(value)) return value[0] ?? "";
  return value ?? "";
}

export default async function HomePage({ searchParams }: { searchParams: HomeSearchParams }) {
  const sp = await searchParams;
  const q = firstString(sp.q).trim();
  const categorySlug = firstString(sp.category).trim();

  const where: Prisma.ProductWhereInput = {
    AND: [
      q
        ? { OR: [{ name: { contains: q } }, { description: { contains: q } }] }
        : {},
      categorySlug ? { category: { slug: categorySlug } } : {},
    ],
  };

  const [categories, products] = await Promise.all([
    prisma.category.findMany({ orderBy: { name: "asc" } }),
    prisma.product.findMany({
      where,
      include: { category: true },
      orderBy: { createdAt: "asc" },
    }),
  ]);

  const activeCategory = categories.find((c) => c.slug === categorySlug);

  return (
    <div className="mx-auto max-w-6xl px-4 py-6">
      <section className="mb-6 flex flex-col gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">精选好物</h1>
          <p className="mt-1 text-sm text-muted">
            {q || activeCategory
              ? `共找到 ${products.length} 件商品`
              : `共 ${products.length} 件商品，慢慢逛`}
          </p>
        </div>
        <CategoryFilter categories={categories} activeSlug={activeCategory?.slug} query={q} />
      </section>

      {products.length === 0 ? (
        <div className="rounded-xl border border-dashed border-border-subtle bg-surface py-20 text-center">
          <p className="text-muted">没有找到符合条件的商品</p>
          <Link href="/" className="mt-3 inline-block text-sm text-accent hover:underline">
            查看全部商品
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 lg:grid-cols-4">
          {products.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      )}
    </div>
  );
}
