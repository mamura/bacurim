import type { ComponentPropsWithRef, ReactNode } from "react";

export type ButtonVariant =
  "solid" | "outline" | "ghost" | "soft" | "white" | "link";

export type ButtonColor =
  | "primary"
  | "secondary"
  | "success"
  | "warning"
  | "error"
  | "info"
  | "neutral";

export type ButtonSize = "sm" | "md" | "lg";

export type ButtonRadius = "none" | "sm" | "md" | "lg" | "full";

export interface ButtonProps extends Omit<
  ComponentPropsWithRef<"button">,
  "color"
> {
  variant?: ButtonVariant;
  color?: ButtonColor;
  size?: ButtonSize;
  radius?: ButtonRadius;
  fullWidth?: boolean;
  loading?: boolean;
  loadingText?: string;
  startIcon?: ReactNode;
  endIcon?: ReactNode;
  iconOnly?: boolean;
}
