import { prisma } from "@/lib/prisma";

export type CartItemWithProduct = Awaited<ReturnType<typeof getCartItems>>[number];

export async function getCartItems(userId: string) {
  return prisma.cartItem.findMany({
    where: { userId },
    include: { product: { include: { category: true } } },
    orderBy: { createdAt: "asc" },
  });
}

export async function getCartCount(userId: string): Promise<number> {
  const result = await prisma.cartItem.aggregate({
    where: { userId },
    _sum: { quantity: true },
  });
  return result._sum.quantity ?? 0;
}

export function summarizeCart(
  items: { quantity: number; product: { price: number } }[]
): { totalQuantity: number; totalAmount: number } {
  return items.reduce(
    (acc, item) => ({
      totalQuantity: acc.totalQuantity + item.quantity,
      totalAmount: acc.totalAmount + item.product.price * item.quantity,
    }),
    { totalQuantity: 0, totalAmount: 0 }
  );
}
