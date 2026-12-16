import { describe, expect, it } from "vitest";
import { render, screen } from "@testing-library/react";
import { ProductCard } from "./index";

const baseProduct = {
  id: "p1",
  name: "无线蓝牙耳机 Pro",
  slug: "wireless-earbuds-pro",
  price: 39900,
  imageUrl: "https://picsum.photos/seed/earbuds/600/600",
  stock: 10,
  category: { name: "数码电子", slug: "digital" },
};

describe("ProductCard", () => {
  it("renders product name, category and formatted price", () => {
    render(<ProductCard product={baseProduct} />);
    expect(screen.getByText("无线蓝牙耳机 Pro")).toBeInTheDocument();
    expect(screen.getByText("数码电子")).toBeInTheDocument();
    expect(screen.getByText("¥399.00")).toBeInTheDocument();
    expect(screen.getByRole("link")).toHaveAttribute("href", "/products/wireless-earbuds-pro");
  });

  it("shows sold out badge when stock is 0", () => {
    render(<ProductCard product={{ ...baseProduct, stock: 0 }} />);
    expect(screen.getByText("已售罄")).toBeInTheDocument();
  });

  it("does not show sold out badge when stock is positive", () => {
    render(<ProductCard product={baseProduct} />);
    expect(screen.queryByText("已售罄")).not.toBeInTheDocument();
  });
});
