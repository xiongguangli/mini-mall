"use client";

import { useActionState } from "react";
import Link from "next/link";
import { login, register, type AuthFormState } from "@/actions/auth";
import type { AuthFormProps } from "./types";

const initialState: AuthFormState = {};

/**
 * AuthForm 组件
 * 登录 / 注册共用的表单，通过 mode 切换字段与提交的 Server Action
 */
export function AuthForm({ mode, redirectTo = "/" }: AuthFormProps) {
  const isRegister = mode === "register";
  const [state, formAction, pending] = useActionState(
    isRegister ? register : login,
    initialState
  );

  const otherHref = `${isRegister ? "/login" : "/register"}${
    redirectTo !== "/" ? `?redirect=${encodeURIComponent(redirectTo)}` : ""
  }`;

  return (
    <form action={formAction} className="flex flex-col gap-4">
      <input type="hidden" name="redirect" value={redirectTo} />

      {isRegister && (
        <div className="flex flex-col gap-1.5">
          <label htmlFor="name" className="text-sm font-medium">
            昵称
          </label>
          <input
            id="name"
            name="name"
            type="text"
            autoComplete="nickname"
            required
            maxLength={30}
            className="input-base input-base-focus"
            placeholder="怎么称呼你"
          />
        </div>
      )}

      <div className="flex flex-col gap-1.5">
        <label htmlFor="email" className="text-sm font-medium">
          邮箱
        </label>
        <input
          id="email"
          name="email"
          type="email"
          autoComplete="email"
          required
          className="input-base input-base-focus"
          placeholder="you@example.com"
        />
      </div>

      <div className="flex flex-col gap-1.5">
        <label htmlFor="password" className="text-sm font-medium">
          密码
        </label>
        <input
          id="password"
          name="password"
          type="password"
          autoComplete={isRegister ? "new-password" : "current-password"}
          required
          minLength={6}
          className="input-base input-base-focus"
          placeholder={isRegister ? "至少 6 位" : "请输入密码"}
        />
      </div>

      {isRegister && (
        <div className="flex flex-col gap-1.5">
          <label htmlFor="confirmPassword" className="text-sm font-medium">
            确认密码
          </label>
          <input
            id="confirmPassword"
            name="confirmPassword"
            type="password"
            autoComplete="new-password"
            required
            minLength={6}
            className="input-base input-base-focus"
            placeholder="再输入一次密码"
          />
        </div>
      )}

      {state.error && (
        <p role="alert" className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-600">
          {state.error}
        </p>
      )}

      <button
        type="submit"
        disabled={pending}
        className="mt-1 rounded-lg bg-accent px-4 py-2.5 text-sm font-medium text-white transition-colors hover:bg-accent-hover disabled:opacity-60"
      >
        {pending ? "提交中…" : isRegister ? "注册并登录" : "登录"}
      </button>

      <p className="text-center text-sm text-muted">
        {isRegister ? "已有账号？" : "还没有账号？"}
        <Link href={otherHref} className="ml-1 font-medium text-accent hover:underline">
          {isRegister ? "去登录" : "去注册"}
        </Link>
      </p>
    </form>
  );
}
