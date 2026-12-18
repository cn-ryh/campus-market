import type { Metadata } from "next";

import { AntdProvider } from "@/components/AntdProvider";
import { AppNav } from "@/components/AppNav";

import "./globals.css";

export const metadata: Metadata = {
  title: {
    default: "校园好物市集",
    template: "%s | 校园好物市集",
  },
  description: "校园商品发布、下单与支付平台",
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="zh-CN" className="h-full antialiased">
      <body className="min-h-full">
        <AntdProvider>
          <AppNav />
          <main className="mx-auto w-full max-w-7xl px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
            {children}
          </main>
        </AntdProvider>
      </body>
    </html>
  );
}
