"use server";

import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import {
  clearAuthCookie,
  hashPassword,
  setAuthCookie,
  signToken,
  verifyPassword,
} from "@/lib/auth";
import { ROLES } from "@/lib/constants";

export type AuthFormState = { error?: string };

function safeRedirect(target: FormDataEntryValue | null): string {
  const value = typeof target === "string" ? target : "";
  if (value.startsWith("/") && !value.startsWith("//")) return value;
  return "/";
}

export async function register(
  _prevState: AuthFormState,
  formData: FormData
): Promise<AuthFormState> {
  const name = String(formData.get("name") ?? "").trim();
  const email = String(formData.get("email") ?? "").trim().toLowerCase();
  const password = String(formData.get("password") ?? "");
  const confirmPassword = String(formData.get("confirmPassword") ?? "");
  const redirectTo = safeRedirect(formData.get("redirect"));

  if (!name || name.length > 30) return { error: "请输入昵称（不超过 30 个字符）" };
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return { error: "邮箱格式不正确" };
  if (password.length < 6) return { error: "密码至少 6 位" };
  if (password !== confirmPassword) return { error: "两次输入的密码不一致" };

  const existing = await prisma.user.findUnique({ where: { email } });
  if (existing) return { error: "该邮箱已被注册" };

  const user = await prisma.user.create({
    data: { email, name, passwordHash: await hashPassword(password), role: ROLES.USER },
  });

  const token = await signToken({ sub: user.id, email: user.email, name: user.name, role: ROLES.USER });
  await setAuthCookie(token);
  redirect(redirectTo);
}

export async function login(
  _prevState: AuthFormState,
  formData: FormData
): Promise<AuthFormState> {
  const email = String(formData.get("email") ?? "").trim().toLowerCase();
  const password = String(formData.get("password") ?? "");
  const redirectTo = safeRedirect(formData.get("redirect"));

  if (!email || !password) return { error: "请输入邮箱和密码" };

  const user = await prisma.user.findUnique({ where: { email } });
  if (!user || !(await verifyPassword(password, user.passwordHash))) {
    return { error: "邮箱或密码错误" };
  }

  const role = user.role === ROLES.ADMIN ? ROLES.ADMIN : ROLES.USER;
  const token = await signToken({ sub: user.id, email: user.email, name: user.name, role });
  await setAuthCookie(token);
  redirect(redirectTo);
}

export async function logout(): Promise<void> {
  await clearAuthCookie();
  redirect("/");
}
