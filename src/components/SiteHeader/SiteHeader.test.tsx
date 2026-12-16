import { describe, expect, it, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import { SiteHeader } from "./index";

vi.mock("@/actions/auth", () => ({ logout: vi.fn() }));

describe("SiteHeader", () => {
  it("shows login and register links for guests", () => {
    render(<SiteHeader cartCount={0} />);
    expect(screen.getByText("登录")).toBeInTheDocument();
    expect(screen.getByText("注册")).toBeInTheDocument();
    expect(screen.queryByText("退出")).not.toBeInTheDocument();
  });

  it("shows user name, orders link and cart count when logged in", () => {
    render(<SiteHeader userName="张三" isAdmin cartCount={3} />);
    expect(screen.getByText("张三")).toBeInTheDocument();
    expect(screen.getByText("我的订单")).toBeInTheDocument();
    expect(screen.getByText("管理后台")).toBeInTheDocument();
    expect(screen.getByText("3")).toBeInTheDocument();
    expect(screen.getByText("退出")).toBeInTheDocument();
  });

  it("hides admin link for non-admin users", () => {
    render(<SiteHeader userName="李四" cartCount={0} />);
    expect(screen.queryByText("管理后台")).not.toBeInTheDocument();
  });
});
