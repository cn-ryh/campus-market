"use client";

import { Input, Segmented } from "antd";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";

import { Alert } from "@/components/ui/Alert";
import { Button } from "@/components/ui/Button";
import { getErrorMessage } from "@/lib/api-client";
import { IS_GATEWAY_MODE } from "@/lib/config";

import { login, registerBuyer, registerSeller } from "../api";
import { clearAuthSession, saveAuthSession, useAuthSession } from "../session";

type AuthMode = "login" | "buyer" | "seller";

const MODE_OPTIONS: Array<{ label: string; value: AuthMode }> = [
  { label: "登录", value: "login" },
  { label: "注册买家", value: "buyer" },
  { label: "注册卖家", value: "seller" },
];

export function LoginForm() {
  const router = useRouter();
  const user = useAuthSession();
  const [mode, setMode] = useState<AuthMode>("login");
  const [account, setAccount] = useState("");
  const [password, setPassword] = useState("");
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [shopName, setShopName] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (!account.trim() || !password) {
      setError("请输入账号和密码");
      return;
    }

    if (mode !== "login") {
      if (account.trim().length < 3) {
        setError("账号长度需为 3~64 位");
        return;
      }
      if (password.length < 6) {
        setError("密码长度需为 6~64 位");
        return;
      }
      if (!name.trim()) {
        setError("请输入姓名");
        return;
      }
      if (!/^\d{6,20}$/.test(phone.trim())) {
        setError("手机号格式不合法");
        return;
      }
      if (mode === "seller" && !shopName.trim()) {
        setError("卖家账号必须填写店铺名称");
        return;
      }
    }

    setSubmitting(true);
    setError(null);
    setSuccess(null);

    try {
      if (mode === "login") {
        const result = await login({
          account: account.trim(),
          password,
        });

        saveAuthSession(result);
        setSubmitting(false);
        router.replace("/");
        return;
      }

      if (mode === "buyer") {
        await registerBuyer({
          account: account.trim(),
          password,
          name: name.trim(),
          phone: phone.trim(),
        });
        setSuccess("买家注册成功，请使用新账号登录。");
      } else {
        await registerSeller({
          account: account.trim(),
          password,
          name: name.trim(),
          phone: phone.trim(),
          shopName: shopName.trim(),
        });
        setSuccess("卖家注册成功，请使用新账号登录。");
      }

      setMode("login");
      setPassword("");
      setName("");
      setPhone("");
      setShopName("");
      setSubmitting(false);
    } catch (requestError) {
      setError(getErrorMessage(requestError));
      setSubmitting(false);
    }
  }

  if (!IS_GATEWAY_MODE) {
    return (
      <div className="space-y-4">
        <Alert tone="info" title="当前运行在 mock 模式">
          mock 数据服务不提供登录与注册接口。切换为 Gateway 模式后，可在这里登录真实后端。
        </Alert>
        <Link
          href="/"
          className="inline-flex min-h-10 items-center justify-center rounded-lg border border-slate-300 bg-white px-4 text-sm font-medium text-slate-800 transition hover:bg-slate-50"
        >
          返回商品市集
        </Link>
      </div>
    );
  }

  if (user) {
    return (
      <div className="space-y-4">
        <Alert tone="success" title="当前已登录">
          你正在以{user.role === "SELLER" ? "卖家" : "买家"}身份（{user.name}
          ）使用市集。
        </Alert>
        <div className="flex flex-wrap gap-3">
          <Link
            href="/"
            className="inline-flex min-h-10 items-center justify-center rounded-lg bg-slate-900 px-4 text-sm font-medium text-white transition hover:bg-slate-700"
          >
            返回商品市集
          </Link>
          {user.role === "BUYER" ? (
            <Link
              href="/orders"
              className="inline-flex min-h-10 items-center justify-center rounded-lg border border-slate-300 bg-white px-4 text-sm font-medium text-slate-800 transition hover:bg-slate-50"
            >
              查看我的订单
            </Link>
          ) : null}
          <Button variant="ghost" onClick={() => clearAuthSession()}>
            退出登录
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <Segmented
        block
        value={mode}
        options={MODE_OPTIONS}
        onChange={(value) => {
          setMode(value as AuthMode);
          setError(null);
          setSuccess(null);
        }}
        disabled={submitting}
      />

      {success ? <Alert tone="success">{success}</Alert> : null}
      {error ? (
        <Alert tone="error" title={mode === "login" ? "登录失败" : "注册失败"}>
          {error}
        </Alert>
      ) : null}

      <form noValidate onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label htmlFor="auth-account" className="mb-1.5 block text-sm font-medium text-slate-700">
            账号
          </label>
          <Input
            id="auth-account"
            value={account}
            onChange={(event) => {
              setAccount(event.target.value);
              setError(null);
            }}
            autoComplete="username"
            placeholder="请输入账号"
            disabled={submitting}
          />
        </div>

        {mode !== "login" ? (
          <>
            <div>
              <label htmlFor="auth-name" className="mb-1.5 block text-sm font-medium text-slate-700">
                姓名
              </label>
              <Input
                id="auth-name"
                value={name}
                onChange={(event) => {
                  setName(event.target.value);
                  setError(null);
                }}
                placeholder="请输入姓名"
                disabled={submitting}
              />
            </div>
            <div>
              <label htmlFor="auth-phone" className="mb-1.5 block text-sm font-medium text-slate-700">
                手机号
              </label>
              <Input
                id="auth-phone"
                value={phone}
                onChange={(event) => {
                  setPhone(event.target.value);
                  setError(null);
                }}
                placeholder="请输入手机号"
                disabled={submitting}
              />
            </div>
            {mode === "seller" ? (
              <div>
                <label htmlFor="auth-shop-name" className="mb-1.5 block text-sm font-medium text-slate-700">
                  店铺名称
                </label>
                <Input
                  id="auth-shop-name"
                  value={shopName}
                  onChange={(event) => {
                    setShopName(event.target.value);
                    setError(null);
                  }}
                  placeholder="请输入店铺名称"
                  disabled={submitting}
                />
              </div>
            ) : null}
          </>
        ) : null}

        <div>
          <label htmlFor="auth-password" className="mb-1.5 block text-sm font-medium text-slate-700">
            密码
          </label>
          <Input.Password
            id="auth-password"
            value={password}
            onChange={(event) => {
              setPassword(event.target.value);
              setError(null);
            }}
            autoComplete={mode === "login" ? "current-password" : "new-password"}
            placeholder={mode === "login" ? "请输入密码" : "至少 6 位"}
            disabled={submitting}
          />
        </div>

        <Button type="submit" className="w-full" disabled={submitting}>
          {submitting
            ? mode === "login"
              ? "登录中…"
              : "注册中…"
            : mode === "login"
              ? "登录"
              : mode === "buyer"
                ? "注册买家账号"
                : "注册卖家账号"}
        </Button>

        <p className="text-center text-xs text-slate-500">
          登录买家账号后可下单与支付；登录卖家账号后可发布与管理商品。
        </p>
      </form>
    </div>
  );
}
