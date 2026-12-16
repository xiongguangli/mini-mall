"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";
import { ORDER_STATUS } from "@/lib/constants";

export type OrderActionResult = { error?: string };

class BusinessError extends Error {}

function generateOrderNo(): string {
  const now = new Date();
  const pad = (n: number, len = 2) => String(n).padStart(len, "0");
  const stamp = `${now.getFullYear()}${pad(now.getMonth() + 1)}${pad(now.getDate())}${pad(now.getHours())}${pad(now.getMinutes())}${pad(now.getSeconds())}`;
  const rand = Math.floor(1000 + Math.random() * 9000);
  return `MM${stamp}${rand}`;
}

/**
 * Create an order from the current user's cart:
 * validate stock -> decrement stock -> create order + item snapshots -> clear cart.
 * Redirects to the new order's detail page on success.
 */
export async function createOrder(): Promise<OrderActionResult> {
  const user = await getCurrentUser();
  if (!user) redirect("/login?redirect=/checkout");

  try {
    const orderId = await prisma.$transaction(async (tx) => {
      const cartItems = await tx.cartItem.findMany({
        where: { userId: user.id },
        include: { product: true },
      });
      if (cartItems.length === 0) throw new BusinessError("购物车为空");

      for (const item of cartItems) {
        if (item.product.stock < item.quantity) {
          throw new BusinessError(`「${item.product.name}」库存不足，仅剩 ${item.product.stock} 件`);
        }
      }

      for (const item of cartItems) {
        await tx.product.update({
          where: { id: item.productId },
          data: { stock: { decrement: item.quantity } },
        });
      }

      const totalAmount = cartItems.reduce(
        (sum, item) => sum + item.product.price * item.quantity,
        0
      );

      const order = await tx.order.create({
        data: {
          orderNo: generateOrderNo(),
          userId: user.id,
          totalAmount,
          status: ORDER_STATUS.PENDING,
          items: {
            create: cartItems.map((item) => ({
              productId: item.productId,
              productName: item.product.name,
              unitPrice: item.product.price,
              quantity: item.quantity,
            })),
          },
        },
      });

      await tx.cartItem.deleteMany({ where: { userId: user.id } });
      return order.id;
    });

    revalidatePath("/", "layout");
    redirect(`/orders/${orderId}`);
  } catch (err) {
    if (err instanceof BusinessError) return { error: err.message };
    throw err;
  }
}

/** Simulate payment: PENDING -> PAID */
export async function payOrder(orderId: string): Promise<OrderActionResult> {
  const user = await getCurrentUser();
  if (!user) return { error: "请先登录" };

  const order = await prisma.order.findUnique({ where: { id: orderId } });
  if (!order || order.userId !== user.id) return { error: "订单不存在" };
  if (order.status !== ORDER_STATUS.PENDING) return { error: "当前订单状态不可支付" };

  await prisma.order.update({
    where: { id: orderId },
    data: { status: ORDER_STATUS.PAID, paidAt: new Date() },
  });

  revalidatePath("/orders");
  revalidatePath(`/orders/${orderId}`);
  revalidatePath("/admin/orders");
  return {};
}

/** Cancel a PENDING order and restore stock. */
export async function cancelOrder(orderId: string): Promise<OrderActionResult> {
  const user = await getCurrentUser();
  if (!user) return { error: "请先登录" };

  try {
    await prisma.$transaction(async (tx) => {
      const order = await tx.order.findUnique({
        where: { id: orderId },
        include: { items: true },
      });
      if (!order || order.userId !== user.id) throw new BusinessError("订单不存在");
      if (order.status !== ORDER_STATUS.PENDING) throw new BusinessError("仅待支付订单可取消");

      await tx.order.update({
        where: { id: orderId },
        data: { status: ORDER_STATUS.CANCELLED },
      });
      for (const item of order.items) {
        await tx.product.update({
          where: { id: item.productId },
          data: { stock: { increment: item.quantity } },
        });
      }
    });
  } catch (err) {
    if (err instanceof BusinessError) return { error: err.message };
    throw err;
  }

  revalidatePath("/orders");
  revalidatePath(`/orders/${orderId}`);
  revalidatePath("/", "layout");
  return {};
}
