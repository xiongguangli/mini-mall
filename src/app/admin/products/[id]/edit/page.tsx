import Link from "next/link";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { ProductForm } from "@/components/ProductForm";

type EditProductPageProps = { params: Promise<{ id: string }> };

export default async function AdminEditProductPage({ params }: EditProductPageProps) {
  const { id } = await params;
  const [product, categories] = await Promise.all([
    prisma.product.findUnique({ where: { id } }),
    prisma.category.findMany({ orderBy: { name: "asc" } }),
  ]);
  if (!product) notFound();

  return (
    <div className="flex flex-col gap-4">
      <div>
        <Link href="/admin/products" className="text-sm text-muted hover:text-accent">
          ← 返回商品列表
        </Link>
        <h2 className="mt-1 text-lg font-semibold">编辑商品</h2>
      </div>
      <ProductForm
        mode="edit"
        productId={product.id}
        categories={categories}
        defaultValues={{
          name: product.name,
          slug: product.slug,
          description: product.description,
          price: (product.price / 100).toFixed(2),
          imageUrl: product.imageUrl,
          stock: String(product.stock),
          categoryId: product.categoryId,
        }}
      />
    </div>
  );
}
