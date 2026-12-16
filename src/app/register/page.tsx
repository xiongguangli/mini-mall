import { redirect } from "next/navigation";
import type { Metadata } from "next";
import { getCurrentUser } from "@/lib/auth";
import { AuthForm } from "@/components/AuthForm";

export const metadata: Metadata = { title: "注册" };

type RegisterPageProps = {
  searchParams: Promise<{ redirect?: string | string[] }>;
};

export default async function RegisterPage({ searchParams }: RegisterPageProps) {
  const sp = await searchParams;
  const raw = Array.isArray(sp.redirect) ? sp.redirect[0] : sp.redirect;
  const redirectTo = raw && raw.startsWith("/") && !raw.startsWith("//") ? raw : "/";

  const user = await getCurrentUser();
  if (user) redirect(redirectTo);

  return (
    <div className="mx-auto flex max-w-md flex-col px-4 py-12">
      <div className="rounded-2xl border border-border-subtle bg-surface p-6 sm:p-8">
        <h1 className="mb-1 text-2xl font-bold tracking-tight">创建账号</h1>
        <p className="mb-6 text-sm text-muted">注册后即可加购商品、下单</p>
        <AuthForm mode="register" redirectTo={redirectTo} />
      </div>
    </div>
  );
}
