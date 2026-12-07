import type { SelectRadius, SelectSize } from "./select.types";

export const triggerClasses = [
  "flex w-full items-center justify-between gap-2",
  "font-body font-regular",
  "border border-border bg-surface text-text-primary",
  "motion-safe:transition-colors motion-safe:duration-150",
  "outline-none",

  // Hover
  "enabled:hover:border-text-secondary",

  // Focus
  "focus:border-primary",
  "focus:ring-2",
  "focus:ring-primary/15",

  // Open
  "data-[state=open]:border-primary",
  "data-[state=open]:ring-2",
  "data-[state=open]:ring-primary/15",

  // Invalid
  "data-[invalid=true]:border-error",
  "data-[invalid=true]:hover:border-error",
  "data-[invalid=true]:focus:border-error",
  "data-[invalid=true]:focus:ring-error/15",
  "data-[invalid=true]:data-[state=open]:border-error",
  "data-[invalid=true]:data-[state=open]:ring-error/15",

  // Disabled
  "disabled:cursor-not-allowed",
  "disabled:bg-background",
  "disabled:opacity-50",

  // Placeholder
  "data-[placeholder]:text-text-secondary/70",
].join(" ");

export const sizeClasses: Record<SelectSize, string> = {
  sm: "h-8 px-3 text-body-sm",
  md: "h-10 px-3 text-body-md",
  lg: "h-12 px-4 text-body-md",
};

export const radiusClasses: Record<SelectRadius, string> = {
  none: "rounded-none",
  sm: "rounded-sm",
  md: "rounded-md",
  lg: "rounded-lg",
  full: "rounded-full",
};

export const valueClasses = ["min-w-0 flex-1", "truncate text-left"].join(" ");

export const triggerIconClasses = [
  "size-4 shrink-0 text-text-secondary",
  "motion-safe:transition-transform",
  "motion-safe:duration-150",
  "group-data-[state=open]:rotate-180",
].join(" ");

export const contentClasses = [
  "relative z-50 max-h-72 min-w-40",
  "overflow-hidden",
  "rounded-sm border border-border",
  "bg-surface text-text-primary shadow-md",
  "font-body",
  "data-[state=closed]:pointer-events-none",
].join(" ");

export const viewportClasses = "p-1";

export const popperContentClasses = [
  "w-[var(--radix-select-trigger-width)]",
  "max-w-[var(--radix-select-content-available-width)]",
  "max-h-[min(18rem,var(--radix-select-content-available-height))]",
  "min-w-0",
].join(" ");

export const itemClasses = [
  "relative flex w-full items-center",
  "cursor-default select-none",
  "rounded-sm py-2 pr-8 pl-3",
  "text-body-md text-text-primary",
  "outline-none",

  // Selected
  "data-[state=checked]:bg-primary-soft",
  "data-[state=checked]:text-primary",
  "data-[state=checked]:font-medium",

  // Highlighted
  "data-[highlighted]:bg-primary-soft",
  "data-[highlighted]:text-primary",

  // Disabled
  "data-[disabled]:pointer-events-none",
  "data-[disabled]:opacity-40",
].join(" ");

export const itemIndicatorClasses = [
  "absolute right-2",
  "flex size-4 items-center justify-center",
].join(" ");

export const labelClasses = [
  "px-3 py-2",
  "text-body-sm font-semibold text-text-secondary",
].join(" ");

export const separatorClasses = "my-1 h-px bg-border";

export const scrollButtonClasses = [
  "flex h-7 cursor-default",
  "items-center justify-center",
  "bg-surface text-text-secondary",
].join(" ");
