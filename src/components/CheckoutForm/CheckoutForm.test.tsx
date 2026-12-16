import { describe, expect, it, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import { CheckoutForm } from "./index";

vi.mock("@/actions/orders", () => ({
  createOrder: vi.fn().mockResolvedValue({}),
}));

describe("CheckoutForm", () => {
  it("renders submit button enabled when total is positive", () => {
    render(<CheckoutForm totalAmount={1990} />);
    expect(screen.getByRole("button", { name: "提交订单" })).toBeEnabled();
  });

  it("disables submit when total is zero", () => {
    render(<CheckoutForm totalAmount={0} />);
    expect(screen.getByRole("button", { name: "提交订单" })).toBeDisabled();
  });
});
