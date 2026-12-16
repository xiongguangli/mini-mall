"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";

export type CartActionResult = { error?: string; success?: boolean };

/** Add a product to the current user's cart (accumulates quantity, checks stock). */
export async function addToCart(
  productId: string,
  quantity: number,
  redirectTo?: string
): Promise<CartActionResult> {
  const user = await getCurrentUser();
  if (!user) redirect(`/login?redirect=${encodeURIComponent(redirectTo ?? "/")}`);

  const qty = Math.floor(quantity);
  if (!Number.isFinite(qty) || qty < 1) return { error: "数量无效" };

  const product = await prisma.product.findUnique({ where: { id: productId } });
  if (!product) return { error: "商品不存在" };
  if (product.stock <= 0) return { error: "商品已售罄" };

  const existing = await prisma.cartItem.findUnique({
    where: { userId_productId: { userId: user.id, productId } },
  });
  const nextQuantity = (existing?.quantity ?? 0) + qty;
  if (nextQuantity > product.stock) return { error: `库存不足，当前仅剩 ${product.stock} 件` };

  await prisma.cartItem.upsert({
    where: { userId_productId: { userId: user.id, productId } },
    update: { quantity: nextQuantity },
    create: { userId: user.id, productId, quantity: qty },
  });

  revalidatePath("/", "layout");
  return { success: true };
}

export async function updateCartItem(itemId: string, quantity: number): Promise<CartActionResult> {
  const user = await getCurrentUser();
  if (!user) return { error: "请先登录" };

  const item = await prisma.cartItem.findUnique({
    where: { id: itemId },
    include: { product: true },
  });
  if (!item || item.userId !== user.id) return { error: "购物车条目不存在" };

  const qty = Math.floor(quantity);
  if (!Number.isFinite(qty) || qty < 1) return { error: "数量无效" };
  if (qty > item.product.stock) return { error: `库存不足，当前仅剩 ${item.product.stock} 件` };

  await prisma.cartItem.update({ where: { id: itemId }, data: { quantity: qty } });
  revalidatePath("/", "layout");
  return { success: true };
}

export async function removeCartItem(itemId: string): Promise<CartActionResult> {
  const user = await getCurrentUser();
  if (!user) return { error: "请先登录" };

  const item = await prisma.cartItem.findUnique({ where: { id: itemId } });
  if (!item || item.userId !== user.id) return { error: "购物车条目不存在" };

  await prisma.cartItem.delete({ where: { id: itemId } });
  revalidatePath("/", "layout");
  return { success: true };
}
