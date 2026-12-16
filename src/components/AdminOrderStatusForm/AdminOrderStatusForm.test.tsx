import { describe, expect, it, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import { AdminOrderStatusForm } from "./index";

vi.mock("@/actions/admin", () => ({
  updateOrderStatus: vi.fn(),
}));

describe("AdminOrderStatusForm", () => {
  it("offers pay and cancel for pending orders", () => {
    render(<AdminOrderStatusForm orderId="o1" status="PENDING" />);
    expect(screen.getByRole("button", { name: "标记为已支付" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "取消订单（回补库存）" })).toBeInTheDocument();
  });

  it("offers shipping for paid orders", () => {
    render(<AdminOrderStatusForm orderId="o1" status="PAID" />);
    expect(screen.getByRole("button", { name: "发货" })).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "取消订单（回补库存）" })).not.toBeInTheDocument();
  });

  it("shows a notice for completed orders", () => {
    render(<AdminOrderStatusForm orderId="o1" status="COMPLETED" />);
    expect(screen.getByText("订单已结束，无可用操作")).toBeInTheDocument();
  });
});
