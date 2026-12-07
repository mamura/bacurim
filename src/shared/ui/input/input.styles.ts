import type { InputRadius, InputSize } from "./input.types";

export const baseClasses = [
  "group relative flex w-full items-center",
  "font-body font-regular",
  "border border-border bg-surface text-text-primary",
  "motion-safe:transition-colors motion-safe:duration-150",

  // Hover
  "hover:border-text-secondary",

  // Focus
  "focus-within:border-primary",
  "focus-within:ring-2",
  "focus-within:ring-primary/15",

  // Invalid
  "data-[invalid=true]:border-error",
  "data-[invalid=true]:hover:border-error",
  "data-[invalid=true]:focus-within:border-error",
  "data-[invalid=true]:focus-within:ring-error/15",

  // Disabled
  "data-[disabled=true]:cursor-not-allowed",
  "data-[disabled=true]:bg-background",
  "data-[disabled=true]:opacity-50",
  "data-[disabled=true]:hover:border-border",

  // Read only
  "data-[readonly=true]:bg-background",
  "data-[readonly=true]:hover:border-border",
].join(" ");

export const sizeClasses: Record<InputSize, string> = {
  sm: "h-8 px-3 text-body-sm",
  md: "h-10 px-3 text-body-md",
  lg: "h-12 px-4 text-body-md",
};

export const radiusClasses: Record<InputRadius, string> = {
  none: "rounded-none",
  sm: "rounded-sm",
  md: "rounded-md",
  lg: "rounded-lg",
  full: "rounded-full",
};

export const iconSizeClasses: Record<InputSize, string> = {
  sm: "[&_svg]:size-4",
  md: "[&_svg]:size-4",
  lg: "[&_svg]:size-5",
};

export const inputClasses = [
  "h-full min-w-0 flex-1",
  "border-none bg-transparent",
  "text-inherit outline-none",
  "placeholder:text-text-secondary/70",
  "disabled:cursor-not-allowed",
  "read-only:cursor-default",
].join(" ");

export const startIconClasses = [
  "mr-2 flex shrink-0",
  "items-center justify-center",
  "text-text-secondary",
].join(" ");

export const endIconClasses = [
  "ml-2 flex shrink-0",
  "items-center justify-center",
  "text-text-secondary",
].join(" ");

export const endAdornmentClasses = [
  "ml-2 flex shrink-0",
  "items-center justify-center",
].join(" ");
