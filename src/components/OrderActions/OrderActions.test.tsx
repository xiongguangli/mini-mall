import { describe, expect, it, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import { OrderActions } from "./index";

vi.mock("@/actions/orders", () => ({
  payOrder: vi.fn().mockResolvedValue({}),
  cancelOrder: vi.fn().mockResolvedValue({}),
}));

vi.mock("next/navigation", () => ({
  useRouter: () => ({ refresh: vi.fn() }),
}));

describe("OrderActions", () => {
  it("renders pay and cancel buttons for pending orders", () => {
    render(<OrderActions orderId="o1" status="PENDING" />);
    expect(screen.getByRole("button", { name: "模拟支付" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "取消订单" })).toBeInTheDocument();
  });

  it("renders nothing for non-pending orders", () => {
    const { container } = render(<OrderActions orderId="o1" status="PAID" />);
    expect(container).toBeEmptyDOMElement();
  });
});
