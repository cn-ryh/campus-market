"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { Tag } from "antd";

import {
  clearAuthSession,
  useAuthSession,
} from "@/features/auth/session";
import { cn } from "@/lib/cn";
import { IS_GATEWAY_MODE } from "@/lib/config";

export function AppNav() {
  const pathname = usePathname();
  const router = useRouter();
  const user = useAuthSession();
  const navigation = [
    {
      href: "/",
      label: "商品市集",
      match: (path: string) =>
        path === "/" || path.startsWith("/products"),
    },
    ...(user?.role === "SELLER"
      ? []
      : [
          {
            href: "/orders",
            label: "订单中心",
            match: (path: string) => path.startsWith("/orders"),
          },
        ]),
  ];

  function handleLogout() {
    clearAuthSession();
    router.replace("/login");
  }

  return (
    <header className="sticky top-0 z-20 border-b border-slate-200 bg-white/90 backdrop-blur">
      <div className="mx-auto flex h-16 w-full max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
        <Link href="/" className="flex items-center gap-3">
          <span className="grid size-9 place-items-center rounded-xl bg-slate-900 font-semibold text-white">
            市
          </span>
          <span>
            <span className="block text-sm font-semibold tracking-wide text-slate-900">
              校园好物市集
            </span>
            <span className="block text-xs text-slate-500">商品 · 订单 · 支付</span>
          </span>
        </Link>

        <nav aria-label="主导航" className="flex items-center gap-1">
          {navigation.map((item) => {
            const active = item.match(pathname);

            return (
              <Link
                key={item.href}
                href={item.href}
                aria-current={active ? "page" : undefined}
                className={cn(
                  "rounded-lg px-3 py-2 text-sm font-medium transition-colors",
                  active
                    ? "bg-slate-100 text-slate-950"
                    : "text-slate-600 hover:bg-slate-50 hover:text-slate-900",
                )}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>

        {IS_GATEWAY_MODE ? (
          <div className="flex shrink-0 items-center gap-2">
            {user ? (
              <>
                <Tag
                  color={user.role === "SELLER" ? "gold" : "blue"}
                  className="!m-0"
                >
                  {user.role === "SELLER" ? "卖家" : "买家"}
                </Tag>
                <span className="hidden max-w-32 truncate text-sm text-slate-600 sm:block">
                  {user.name}
                </span>
                <button
                  type="button"
                  onClick={handleLogout}
                  className="rounded-lg px-2.5 py-2 text-xs font-medium text-slate-500 transition hover:bg-slate-100 hover:text-slate-900"
                >
                  退出
                </button>
              </>
            ) : (
              <Link
                href="/login"
                className="rounded-lg bg-slate-900 px-3 py-2 text-sm font-medium text-white transition hover:bg-slate-700"
              >
                登录
              </Link>
            )}
          </div>
        ) : null}
      </div>
    </header>
  );
}
