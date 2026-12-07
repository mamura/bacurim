import { cn } from "@shared/lib/cn";
import type { ComponentPropsWithoutRef } from "react";

export type BadgeColor =
  | "primary"
  | "secondary"
  | "success"
  | "warning"
  | "error"
  | "info"
  | "neutral";

export type BadgeVariant = "solid" | "soft" | "outline";

export type BadgeSize = "sm" | "md" | "lg";

export type BadgeRadius = "none" | "sm" | "md" | "lg" | "full";

export interface BadgeProps extends Omit<
  ComponentPropsWithoutRef<"span">,
  "color"
> {
  color?: BadgeColor;
  variant?: BadgeVariant;
  size?: BadgeSize;
  radius?: BadgeRadius;
}

const baseClasses = [
  "inline-flex max-w-full items-center",
  "justify-center gap-1.5",
  "border border-transparent",
  "font-body font-medium leading-none",
  "whitespace-nowrap",
].join(" ");

const sizeClasses: Record<BadgeSize, string> = {
  sm: "min-h-5 px-1.5 py-0.5 text-xs",
  md: "min-h-6 px-2 py-1 text-xs",
  lg: "min-h-7 px-2.5 py-1 text-sm",
};

const radiusClasses: Record<BadgeRadius, string> = {
  none: "rounded-none",
  sm: "rounded-sm",
  md: "rounded-md",
  lg: "rounded-lg",
  full: "rounded-full",
};

const colorClasses: Record<BadgeVariant, Record<BadgeColor, string>> = {
  solid: {
    primary: "bg-primary text-white",
    secondary: "bg-secondary text-white",
    success: "bg-success text-white",
    warning: "bg-warning text-white",
    error: "bg-error text-white",
    info: "bg-info text-white",
    neutral: "bg-text-secondary text-white",
  },

  soft: {
    primary: "bg-primary-soft text-primary",
    secondary: "bg-secondary-soft text-secondary",
    success: "bg-success-soft text-success",
    warning: "bg-warning-soft text-warning",
    error: "bg-error-soft text-error",
    info: "bg-info-soft text-info",
    neutral: "bg-background text-text-secondary",
  },

  outline: {
    primary: "border-primary text-primary",
    secondary: "border-secondary text-secondary",
    success: "border-success text-success",
    warning: "border-warning text-warning",
    error: "border-error text-error",
    info: "border-info text-info",
    neutral: "border-border text-text-secondary",
  },
};

export function Badge({
  color = "primary",
  variant = "soft",
  size = "md",
  radius = "sm",
  className,
  children,
  ...props
}: BadgeProps) {
  return (
    <span
      {...props}
      className={cn(
        baseClasses,
        sizeClasses[size],
        radiusClasses[radius],
        colorClasses[variant][color],
        className,
      )}
    >
      {children}
    </span>
  );
}
