import { describe, expect, it, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import { CategoryManager } from "./index";

vi.mock("@/actions/admin", () => ({
  createCategory: vi.fn(),
  updateCategory: vi.fn(),
  deleteCategory: vi.fn(),
}));

vi.mock("next/navigation", () => ({
  useRouter: () => ({ refresh: vi.fn() }),
}));

describe("CategoryManager", () => {
  it("renders the create form and existing categories", () => {
    render(
      <CategoryManager
        categories={[
          { id: "c1", name: "数码电子", slug: "digital", productCount: 4 },
          { id: "c2", name: "食品饮料", slug: "food", productCount: 2 },
        ]}
      />
    );
    expect(screen.getByRole("button", { name: "新增分类" })).toBeInTheDocument();
    expect(screen.getByDisplayValue("数码电子")).toBeInTheDocument();
    expect(screen.getByText("4 个商品")).toBeInTheDocument();
    expect(screen.getAllByRole("button", { name: "删除" })).toHaveLength(2);
  });

  it("shows empty state when there are no categories", () => {
    render(<CategoryManager categories={[]} />);
    expect(screen.getByText("暂无分类")).toBeInTheDocument();
  });
});
