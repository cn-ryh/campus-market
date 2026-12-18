"use client";

import { Button as AntdButton } from "antd";
import type { ButtonHTMLAttributes } from "react";

import { cn } from "@/lib/cn";

type ButtonVariant = "primary" | "secondary" | "ghost" | "danger";
type ButtonSize = "sm" | "md";

interface ButtonProps
  extends Omit<ButtonHTMLAttributes<HTMLButtonElement>, "color"> {
  variant?: ButtonVariant;
  size?: ButtonSize;
}

export function Button({
  className,
  variant = "primary",
  size = "md",
  type = "button",
  disabled,
  ...props
}: ButtonProps) {
  const antdType =
    variant === "primary" || variant === "danger"
      ? "primary"
      : variant === "ghost"
        ? "text"
        : "default";

  return (
    <AntdButton
      htmlType={type}
      type={antdType}
      danger={variant === "danger"}
      size={size === "sm" ? "small" : "middle"}
      disabled={disabled}
      className={cn(size === "sm" ? "min-h-8" : "min-h-10", className)}
      {...props}
    />
  );
}
