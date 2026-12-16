import { redirect } from "next/navigation";
import type { Metadata } from "next";
import { getCurrentUser } from "@/lib/auth";
import { AuthForm } from "@/components/AuthForm";

export const metadata: Metadata = { title: "登录" };

type LoginPageProps = {
  searchParams: Promise<{ redirect?: string | string[] }>;
};

export default async function LoginPage({ searchParams }: LoginPageProps) {
  const sp = await searchParams;
  const raw = Array.isArray(sp.redirect) ? sp.redirect[0] : sp.redirect;
  const redirectTo = raw && raw.startsWith("/") && !raw.startsWith("//") ? raw : "/";

  const user = await getCurrentUser();
  if (user) redirect(redirectTo);

  return (
    <div className="mx-auto flex max-w-md flex-col px-4 py-12">
      <div className="rounded-2xl border border-border-subtle bg-surface p-6 sm:p-8">
        <h1 className="mb-1 text-2xl font-bold tracking-tight">欢迎回来</h1>
        <p className="mb-6 text-sm text-muted">登录后可以管理购物车和订单</p>
        <AuthForm mode="login" redirectTo={redirectTo} />
      </div>
      <p className="mt-4 text-center text-xs text-muted">
        演示账号：user@example.com / user123 · 管理员：admin@example.com / admin123
      </p>
    </div>
  );
}
