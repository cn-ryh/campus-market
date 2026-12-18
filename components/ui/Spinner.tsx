"use client";

import { Spin } from "antd";

import { cn } from "@/lib/cn";

interface SpinnerProps {
  label?: string;
  className?: string;
}

export function Spinner({ label = "加载中…", className }: SpinnerProps) {
  return (
    <div
      role="status"
      aria-live="polite"
      className={cn(
        "flex items-center justify-center gap-3 py-10 text-sm text-slate-500",
        className,
      )}
    >
      <Spin />
      <span>{label}</span>
    </div>
  );
}
