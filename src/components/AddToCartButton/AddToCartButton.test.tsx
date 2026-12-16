import { describe, expect, it, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import { AddToCartButton } from "./index";

vi.mock("@/actions/cart", () => ({
  addToCart: vi.fn().mockResolvedValue({ success: true }),
}));

vi.mock("next/navigation", () => ({
  useRouter: () => ({ refresh: vi.fn() }),
}));

describe("AddToCartButton", () => {
  it("renders add to cart button and stock when in stock", () => {
    render(<AddToCartButton productId="p1" stock={5} redirectTo="/products/p1" />);
    expect(screen.getByRole("button", { name: "加入购物车" })).toBeEnabled();
    expect(screen.getByText("库存 5 件")).toBeInTheDocument();
  });

  it("disables button and shows sold out when stock is 0", () => {
    render(<AddToCartButton productId="p1" stock={0} redirectTo="/products/p1" />);
    const button = screen.getByRole("button", { name: "已售罄" });
    expect(button).toBeDisabled();
  });
});
