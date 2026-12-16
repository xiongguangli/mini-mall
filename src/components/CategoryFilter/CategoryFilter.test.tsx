import { describe, expect, it } from "vitest";
import { render, screen } from "@testing-library/react";
import { CategoryFilter } from "./index";

const categories = [
  { id: "1", name: "数码电子", slug: "digital" },
  { id: "2", name: "食品饮料", slug: "food" },
];

describe("CategoryFilter", () => {
  it("renders all category links with query preserved", () => {
    render(<CategoryFilter categories={categories} query="耳机" />);
    expect(screen.getByText("全部")).toHaveAttribute("href", "/?q=%E8%80%B3%E6%9C%BA");
    expect(screen.getByText("数码电子")).toHaveAttribute(
      "href",
      "/?q=%E8%80%B3%E6%9C%BA&category=digital"
    );
  });

  it("renders plain hrefs without query", () => {
    render(<CategoryFilter categories={categories} activeSlug="food" />);
    expect(screen.getByText("全部")).toHaveAttribute("href", "/");
    expect(screen.getByText("食品饮料")).toHaveAttribute("href", "/?category=food");
  });
});
