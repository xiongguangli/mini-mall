import { describe, expect, it } from "vitest";
import { render, screen } from "@testing-library/react";
import { OrderStatusBadge } from "./index";

describe("OrderStatusBadge", () => {
  it("renders the Chinese label for a known status", () => {
    render(<OrderStatusBadge status="PAID" />);
    expect(screen.getByText("已支付")).toBeInTheDocument();
  });

  it("renders each status label", () => {
    const { rerender } = render(<OrderStatusBadge status="PENDING" />);
    expect(screen.getByText("待支付")).toBeInTheDocument();
    rerender(<OrderStatusBadge status="SHIPPED" />);
    expect(screen.getByText("已发货")).toBeInTheDocument();
    rerender(<OrderStatusBadge status="COMPLETED" />);
    expect(screen.getByText("已完成")).toBeInTheDocument();
    rerender(<OrderStatusBadge status="CANCELLED" />);
    expect(screen.getByText("已取消")).toBeInTheDocument();
  });
});
