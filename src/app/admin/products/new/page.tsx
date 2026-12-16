import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { ProductForm } from "@/components/ProductForm";

export default async function AdminNewProductPage() {
  const categories = await prisma.category.findMany({ orderBy: { name: "asc" } });

  return (
    <div className="flex flex-col gap-4">
      <div>
        <Link href="/admin/products" className="text-sm text-muted hover:text-accent">
          ← 返回商品列表
        </Link>
        <h2 className="mt-1 text-lg font-semibold">新建商品</h2>
      </div>
      {categories.length === 0 ? (
        <p className="rounded-lg bg-amber-50 px-3 py-2 text-sm text-amber-700">
          请先创建一个分类，再新建商品。<Link href="/admin/categories" className="underline">去分类管理</Link>
        </p>
      ) : (
        <ProductForm mode="create" categories={categories} />
      )}
    </div>
  );
}
