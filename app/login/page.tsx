import type { Metadata } from "next";

import { LoginForm } from "@/features/auth/components/LoginForm";

export const metadata: Metadata = {
  title: "登录",
};

export default function LoginPage() {
  return (
    <div className="mx-auto max-w-md py-8">
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
        <div className="mb-6">
          <p className="text-sm font-medium text-slate-500">账号登录 / 注册</p>
          <h1 className="mt-1 text-2xl font-bold tracking-tight text-slate-950">
            登录校园好物市集
          </h1>
          <p className="mt-2 text-sm leading-6 text-slate-600">
            卖家登录后可发布与管理商品；买家登录后可下单、支付与管理订单。
          </p>
        </div>
        <LoginForm />
      </div>
    </div>
  );
}
