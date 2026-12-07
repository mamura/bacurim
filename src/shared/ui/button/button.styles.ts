import type {
  ButtonColor,
  ButtonRadius,
  ButtonSize,
  ButtonVariant,
} from "./button.types";

export const baseClasses = [
  "relative inline-flex shrink-0 items-center justify-center",
  "font-body font-medium whitespace-nowrap",
  "border border-transparent",
  "cursor-pointer select-none",
  "motion-safe:transition-colors motion-safe:duration-150",
  "focus-visible:outline-2",
  "focus-visible:outline-offset-2",
  "focus-visible:outline-primary",
  "disabled:cursor-not-allowed disabled:opacity-50",
].join(" ");

export const sizeClasses: Record<ButtonSize, string> = {
  sm: "h-8 gap-1.5 px-3 text-body-sm",
  md: "h-10 gap-2 px-4 text-body-md",
  lg: "h-12 gap-2.5 px-5 text-body-md",
};

export const iconSizeClasses: Record<ButtonSize, string> = {
  sm: "size-8",
  md: "size-10",
  lg: "size-12",
};

export const radiusClasses: Record<ButtonRadius, string> = {
  none: "rounded-none",
  sm: "rounded-sm",
  md: "rounded-md",
  lg: "rounded-lg",
  full: "rounded-full",
};

export const spinnerSizeClasses: Record<ButtonSize, string> = {
  sm: "size-3.5",
  md: "size-4",
  lg: "size-5",
};

export const colorClasses: Record<
  ButtonColor,
  Record<ButtonVariant, string>
> = {
  primary: {
    solid:
      "bg-primary text-primary-contrast enabled:hover:bg-primary-hover enabled:active:bg-primary-active",
    outline:
      "border-primary text-primary enabled:hover:bg-primary-soft enabled:active:bg-primary-soft",
    ghost:
      "text-primary enabled:hover:bg-primary-soft enabled:active:bg-primary-soft",
    soft: "bg-primary-soft text-primary enabled:hover:bg-primary-soft/80 enabled:active:bg-primary-soft",
    white:
      "border-border bg-surface text-primary enabled:hover:bg-primary-soft enabled:active:bg-primary-soft",
    link: "text-primary underline-offset-4 enabled:hover:underline enabled:active:opacity-75",
  },

  secondary: {
    solid:
      "bg-secondary text-secondary-contrast enabled:hover:bg-secondary-hover enabled:active:bg-secondary-active",
    outline:
      "border-secondary text-secondary enabled:hover:bg-secondary-soft enabled:active:bg-secondary-soft",
    ghost:
      "text-secondary enabled:hover:bg-secondary-soft enabled:active:bg-secondary-soft",
    soft: "bg-secondary-soft text-secondary enabled:hover:bg-secondary-soft/80 enabled:active:bg-secondary-soft",
    white:
      "border-border bg-surface text-secondary enabled:hover:bg-secondary-soft enabled:active:bg-secondary-soft",
    link: "text-secondary underline-offset-4 enabled:hover:underline enabled:active:opacity-75",
  },

  success: {
    solid:
      "bg-success text-success-contrast enabled:hover:bg-success-hover enabled:active:bg-success-active",
    outline:
      "border-success text-success enabled:hover:bg-success-soft enabled:active:bg-success-soft",
    ghost:
      "text-success enabled:hover:bg-success-soft enabled:active:bg-success-soft",
    soft: "bg-success-soft text-success enabled:hover:bg-success-soft/80 enabled:active:bg-success-soft",
    white:
      "border-border bg-surface text-success enabled:hover:bg-success-soft enabled:active:bg-success-soft",
    link: "text-success underline-offset-4 enabled:hover:underline enabled:active:opacity-75",
  },

  warning: {
    solid:
      "bg-warning text-warning-contrast enabled:hover:bg-warning-hover enabled:active:bg-warning-active",
    outline:
      "border-warning text-warning enabled:hover:bg-warning-soft enabled:active:bg-warning-soft",
    ghost:
      "text-warning enabled:hover:bg-warning-soft enabled:active:bg-warning-soft",
    soft: "bg-warning-soft text-warning enabled:hover:bg-warning-soft/80 enabled:active:bg-warning-soft",
    white:
      "border-border bg-surface text-warning enabled:hover:bg-warning-soft enabled:active:bg-warning-soft",
    link: "text-warning underline-offset-4 enabled:hover:underline enabled:active:opacity-75",
  },

  error: {
    solid:
      "bg-error text-error-contrast enabled:hover:bg-error-hover enabled:active:bg-error-active",
    outline:
      "border-error text-error enabled:hover:bg-error-soft enabled:active:bg-error-soft",
    ghost:
      "text-error enabled:hover:bg-error-soft enabled:active:bg-error-soft",
    soft: "bg-error-soft text-error enabled:hover:bg-error-soft/80 enabled:active:bg-error-soft",
    white:
      "border-border bg-surface text-error enabled:hover:bg-error-soft enabled:active:bg-error-soft",
    link: "text-error underline-offset-4 enabled:hover:underline enabled:active:opacity-75",
  },

  info: {
    solid:
      "bg-info text-info-contrast enabled:hover:bg-info-hover enabled:active:bg-info-active",
    outline:
      "border-info text-info enabled:hover:bg-info-soft enabled:active:bg-info-soft",
    ghost: "text-info enabled:hover:bg-info-soft enabled:active:bg-info-soft",
    soft: "bg-info-soft text-info enabled:hover:bg-info-soft/80 enabled:active:bg-info-soft",
    white:
      "border-border bg-surface text-info enabled:hover:bg-info-soft enabled:active:bg-info-soft",
    link: "text-info underline-offset-4 enabled:hover:underline enabled:active:opacity-75",
  },

  neutral: {
    solid:
      "bg-text-primary text-text-inverse enabled:hover:opacity-90 enabled:active:opacity-80",
    outline:
      "border-border bg-surface text-text-primary enabled:hover:bg-background enabled:active:bg-background",
    ghost:
      "text-text-primary enabled:hover:bg-background enabled:active:bg-background",
    soft: "bg-background text-text-primary enabled:hover:brightness-95 enabled:active:brightness-90",
    white:
      "border-border bg-surface text-text-primary enabled:hover:bg-background enabled:active:bg-background",
    link: "text-text-primary underline-offset-4 enabled:hover:underline enabled:active:opacity-75",
  },
};
