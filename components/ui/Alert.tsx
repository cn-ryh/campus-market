"use client";

import { Alert as AntdAlert } from "antd";
import type { ReactNode } from "react";

import { cn } from "@/lib/cn";

type AlertTone = "success" | "error" | "warning" | "info";

interface AlertProps {
  tone?: AlertTone;
  title?: string;
  children: ReactNode;
  className?: string;
}

export function Alert({
  tone = "info",
  title,
  children,
  className,
}: AlertProps) {
  return (
    <AntdAlert
      type={tone}
      showIcon
      title={title ?? children}
      description={title ? children : undefined}
      className={cn(className)}
      role={tone === "error" ? "alert" : "status"}
    />
  );
}
