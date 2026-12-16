import { describe, expect, it, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import { AdminNav } from "./index";

vi.mock("next/navigation", () => ({
  usePathname: () => "/admin/products",
}));

describe("AdminNav", () => {
  it("renders all admin sections", () => {
    render(<AdminNav />);
    expect(screen.getByText("概览")).toBeInTheDocument();
    expect(screen.getByText("商品管理")).toBeInTheDocument();
    expect(screen.getByText("分类管理")).toBeInTheDocument();
    expect(screen.getByText("订单管理")).toBeInTheDocument();
  });

  it("marks the current section as active", () => {
    render(<AdminNav />);
    expect(screen.getByText("商品管理")).toHaveClass("text-accent");
    expect(screen.getByText("概览")).not.toHaveClass("text-accent");
  });
});
