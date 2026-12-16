import { describe, expect, it, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import { DeleteProductButton } from "./index";

vi.mock("@/actions/admin", () => ({
  deleteProduct: vi.fn().mockResolvedValue({}),
}));

vi.mock("next/navigation", () => ({
  useRouter: () => ({ refresh: vi.fn() }),
}));

describe("DeleteProductButton", () => {
  it("renders a delete button", () => {
    render(<DeleteProductButton productId="p1" productName="测试商品" />);
    expect(screen.getByRole("button", { name: "删除" })).toBeInTheDocument();
  });
});
