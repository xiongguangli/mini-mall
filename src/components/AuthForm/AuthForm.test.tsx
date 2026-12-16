import { describe, expect, it, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import { AuthForm } from "./index";

vi.mock("@/actions/auth", () => ({
  login: vi.fn(),
  register: vi.fn(),
}));

describe("AuthForm", () => {
  it("renders login fields only in login mode", () => {
    render(<AuthForm mode="login" />);
    expect(screen.getByLabelText("邮箱")).toBeInTheDocument();
    expect(screen.getByLabelText("密码")).toBeInTheDocument();
    expect(screen.queryByLabelText("昵称")).not.toBeInTheDocument();
    expect(screen.queryByLabelText("确认密码")).not.toBeInTheDocument();
    expect(screen.getByRole("button", { name: "登录" })).toBeInTheDocument();
  });

  it("renders register fields in register mode", () => {
    render(<AuthForm mode="register" redirectTo="/products/a" />);
    expect(screen.getByLabelText("昵称")).toBeInTheDocument();
    expect(screen.getByLabelText("确认密码")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "注册并登录" })).toBeInTheDocument();
  });

  it("links to the other auth page preserving redirect", () => {
    render(<AuthForm mode="login" redirectTo="/cart" />);
    expect(screen.getByRole("link", { name: "去注册" })).toHaveAttribute(
      "href",
      "/register?redirect=%2Fcart"
    );
  });
});
