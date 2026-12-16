import { describe, expect, it, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import { CartItemRow } from "./index";

vi.mock("@/actions/cart", () => ({
  updateCartItem: vi.fn().mockResolvedValue({ success: true }),
  removeCartItem: vi.fn().mockResolvedValue({ success: true }),
}));

vi.mock("next/navigation", () => ({
  useRouter: () => ({ refresh: vi.fn() }),
}));

const item = {
  id: "c1",
  quantity: 2,
  product: {
    id: "p1",
    name: "机械键盘 87 键",
    slug: "mechanical-keyboard-87",
    price: 29900,
    imageUrl: "https://picsum.photos/seed/keyboard/600/600",
    stock: 10,
  },
};

describe("CartItemRow", () => {
  it("renders product name, quantity and subtotal", () => {
    render(<CartItemRow item={item} />);
    expect(screen.getByText("机械键盘 87 键")).toBeInTheDocument();
    expect(screen.getByText("2")).toBeInTheDocument();
    expect(screen.getByText("¥598.00")).toBeInTheDocument();
  });

  it("warns when quantity exceeds stock", () => {
    render(<CartItemRow item={{ ...item, quantity: 11 }} />);
    expect(screen.getByText(/库存仅剩 10 件/)).toBeInTheDocument();
  });
});
