"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";
import { ORDER_STATUS, ORDER_STATUS_FLOW, ROLES, type OrderStatus } from "@/lib/constants";
import { slugify } from "@/lib/format";

export type AdminActionResult = { error?: string };

async function ensureAdmin(): Promise<AdminActionResult | null> {
  const user = await getCurrentUser();
  if (!user || user.role !== ROLES.ADMIN) return { error: "无权限操作" };
  return null;
}

type ProductInput = {
  name: string;
  slug: string;
  description: string;
  price: number; // cents
  imageUrl: string;
  stock: number;
  categoryId: string;
};

function parseProductForm(formData: FormData): { data?: ProductInput; error?: string } {
  const name = String(formData.get("name") ?? "").trim();
  const description = String(formData.get("description") ?? "").trim();
  const imageUrl = String(formData.get("imageUrl") ?? "").trim();
  const categoryId = String(formData.get("categoryId") ?? "");
  const slugInput = String(formData.get("slug") ?? "").trim();
  const priceYuan = Number(formData.get("price"));
  const stock = Number(formData.get("stock"));

  if (!name) return { error: "请输入商品名称" };
  if (!description) return { error: "请输入商品描述" };
  if (!Number.isFinite(priceYuan) || priceYuan <= 0) return { error: "价格必须大于 0" };
  if (!Number.isInteger(stock) || stock < 0) return { error: "库存必须为非负整数" };
  if (!imageUrl) return { error: "请输入图片地址" };
  if (!categoryId) return { error: "请选择分类" };

  const slug = slugify(slugInput || name);
  if (!slug) return { error: "无法生成有效的 URL 标识，请手动填写" };

  return {
    data: {
      name,
      slug,
      description,
      price: Math.round(priceYuan * 100),
      imageUrl,
      stock,
      categoryId,
    },
  };
}

export async function createProduct(
  _prevState: AdminActionResult,
  formData: FormData
): Promise<AdminActionResult> {
  const denied = await ensureAdmin();
  if (denied) return denied;

  const { data, error } = parseProductForm(formData);
  if (!data) return { error };

  const [dupSlug, category] = await Promise.all([
    prisma.product.findUnique({ where: { slug: data.slug } }),
    prisma.category.findUnique({ where: { id: data.categoryId } }),
  ]);
  if (dupSlug) return { error: "该 URL 标识已存在，请更换" };
  if (!category) return { error: "分类不存在" };

  await prisma.product.create({ data });
  revalidatePath("/", "layout");
  redirect("/admin/products");
}

export async function updateProduct(
  productId: string,
  _prevState: AdminActionResult,
  formData: FormData
): Promise<AdminActionResult> {
  const denied = await ensureAdmin();
  if (denied) return denied;

  const { data, error } = parseProductForm(formData);
  if (!data) return { error };

  const product = await prisma.product.findUnique({ where: { id: productId } });
  if (!product) return { error: "商品不存在" };

  const [dupSlug, category] = await Promise.all([
    prisma.product.findUnique({ where: { slug: data.slug } }),
    prisma.category.findUnique({ where: { id: data.categoryId } }),
  ]);
  if (dupSlug && dupSlug.id !== productId) return { error: "该 URL 标识已存在，请更换" };
  if (!category) return { error: "分类不存在" };

  await prisma.product.update({ where: { id: productId }, data });
  revalidatePath("/", "layout");
  redirect("/admin/products");
}

export async function deleteProduct(
  _prevState: AdminActionResult,
  formData: FormData
): Promise<AdminActionResult> {
  const denied = await ensureAdmin();
  if (denied) return denied;

  const productId = String(formData.get("productId") ?? "");
  const product = await prisma.product.findUnique({ where: { id: productId } });
  if (!product) return { error: "商品不存在" };

  // Cart items cascade-delete; order items keep their snapshot so history is preserved.
  await prisma.product.delete({ where: { id: productId } });
  revalidatePath("/", "layout");
  return {};
}

export async function createCategory(
  _prevState: AdminActionResult,
  formData: FormData
): Promise<AdminActionResult> {
  const denied = await ensureAdmin();
  if (denied) return denied;

  const name = String(formData.get("name") ?? "").trim();
  const slugInput = String(formData.get("slug") ?? "").trim();
  if (!name) return { error: "请输入分类名称" };
  const slug = slugify(slugInput || name);
  if (!slug) return { error: "无法生成有效的 URL 标识，请手动填写" };

  const existing = await prisma.category.findFirst({ where: { OR: [{ name }, { slug }] } });
  if (existing) return { error: "分类名称或 URL 标识已存在" };

  await prisma.category.create({ data: { name, slug } });
  revalidatePath("/", "layout");
  return {};
}

export async function updateCategory(
  _prevState: AdminActionResult,
  formData: FormData
): Promise<AdminActionResult> {
  const denied = await ensureAdmin();
  if (denied) return denied;

  const id = String(formData.get("categoryId") ?? "");
  const name = String(formData.get("name") ?? "").trim();
  const slugInput = String(formData.get("slug") ?? "").trim();
  if (!name) return { error: "请输入分类名称" };
  const slug = slugify(slugInput || name);
  if (!slug) return { error: "无法生成有效的 URL 标识，请手动填写" };

  const category = await prisma.category.findUnique({ where: { id } });
  if (!category) return { error: "分类不存在" };

  const conflict = await prisma.category.findFirst({
    where: { OR: [{ name }, { slug }], NOT: { id } },
  });
  if (conflict) return { error: "分类名称或 URL 标识已存在" };

  await prisma.category.update({ where: { id }, data: { name, slug } });
  revalidatePath("/", "layout");
  return {};
}

export async function deleteCategory(
  _prevState: AdminActionResult,
  formData: FormData
): Promise<AdminActionResult> {
  const denied = await ensureAdmin();
  if (denied) return denied;

  const id = String(formData.get("categoryId") ?? "");
  const category = await prisma.category.findUnique({
    where: { id },
    include: { _count: { select: { products: true } } },
  });
  if (!category) return { error: "分类不存在" };
  if (category._count.products > 0) {
    return { error: `该分类下还有 ${category._count.products} 个商品，请先移除或转移商品` };
  }

  await prisma.category.delete({ where: { id } });
  revalidatePath("/", "layout");
  return {};
}

/** Admin order status transition following ORDER_STATUS_FLOW. */
export async function updateOrderStatus(
  _prevState: AdminActionResult,
  formData: FormData
): Promise<AdminActionResult> {
  const denied = await ensureAdmin();
  if (denied) return denied;

  const orderId = String(formData.get("orderId") ?? "");
  const nextStatus = String(formData.get("status") ?? "") as OrderStatus;
  if (!(nextStatus in ORDER_STATUS)) return { error: "无效的订单状态" };

  const order = await prisma.order.findUnique({
    where: { id: orderId },
    include: { items: true },
  });
  if (!order) return { error: "订单不存在" };

  const current = order.status as OrderStatus;
  if (!ORDER_STATUS_FLOW[current]?.includes(nextStatus)) {
    return { error: `不能从「${current}」变更为「${nextStatus}」` };
  }

  await prisma.$transaction(async (tx) => {
    await tx.order.update({
      where: { id: orderId },
      data: {
        status: nextStatus,
        ...(nextStatus === ORDER_STATUS.PAID && !order.paidAt ? { paidAt: new Date() } : {}),
      },
    });
    if (nextStatus === ORDER_STATUS.CANCELLED) {
      for (const item of order.items) {
        await tx.product.update({
          where: { id: item.productId },
          data: { stock: { increment: item.quantity } },
        });
      }
    }
  });

  revalidatePath("/admin/orders");
  revalidatePath(`/admin/orders/${orderId}`);
  revalidatePath("/orders");
  revalidatePath("/", "layout");
  return {};
}
