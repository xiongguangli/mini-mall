import { describe, expect, it, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import { ProductForm } from "./index";

vi.mock("@/actions/admin", () => ({
  createProduct: vi.fn(),
  updateProduct: vi.fn(),
}));

const categories = [
  { id: "c1", name: "数码电子" },
  { id: "c2", name: "食品饮料" },
];

describe("ProductForm", () => {
  it("renders create mode with empty fields and category options", () => {
    render(<ProductForm mode="create" categories={categories} />);
    expect(screen.getByLabelText("商品名称 *")).toHaveValue("");
    expect(screen.getByRole("option", { name: "数码电子" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "创建商品" })).toBeInTheDocument();
  });

  it("prefills defaults in edit mode", () => {
    render(
      <ProductForm
        mode="edit"
        productId="p1"
        categories={categories}
        defaultValues={{
          name: "机械键盘 87 键",
          slug: "mechanical-keyboard-87",
          description: "热插拔轴体",
          price: "299.00",
          imageUrl: "https://picsum.photos/seed/keyboard/600/600",
          stock: "30",
          categoryId: "c1",
        }}
      />
    );
    expect(screen.getByLabelText("商品名称 *")).toHaveValue("机械键盘 87 键");
    expect(screen.getByLabelText("价格（元）*")).toHaveValue(299);
    expect(screen.getByLabelText("分类 *")).toHaveValue("c1");
    expect(screen.getByRole("button", { name: "保存修改" })).toBeInTheDocument();
  });
});
