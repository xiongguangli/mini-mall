import { describe, expect, it } from "vitest";
import { render, screen } from "@testing-library/react";
import { SearchBar } from "./index";

describe("SearchBar", () => {
  it("renders search input with default value and submit button", () => {
    render(<SearchBar defaultValue="耳机" />);
    expect(screen.getByRole("searchbox")).toHaveValue("耳机");
    expect(screen.getByRole("button", { name: "搜索" })).toBeInTheDocument();
  });

  it("keeps current category as a hidden field", () => {
    const { container } = render(<SearchBar category="digital" />);
    const hidden = container.querySelector('input[name="category"]');
    expect(hidden).toHaveValue("digital");
  });
});
