import type { DialogSize } from "./dialog.types";

export const overlayClasses = ["fixed inset-0 z-50", "bg-black/50"].join(" ");

export const contentClasses = [
  "fixed left-1/2 top-1/2 z-50",
  "-translate-x-1/2 -translate-y-1/2",

  // Dimensions
  "w-[calc(100%-2rem)]",
  "max-h-[calc(100dvh-2rem)]",

  // Layout
  "flex min-w-0 flex-col",
  "overflow-y-auto overscroll-contain",

  // Appearance
  "rounded-lg border border-border",
  "bg-surface text-text-primary",
  "shadow-xl",

  // Typography
  "font-body",

  // Focus
  "outline-none",
].join(" ");

export const sizeClasses: Record<DialogSize, string> = {
  sm: "max-w-sm",
  md: "max-w-lg",
  lg: "max-w-2xl",
  xl: "max-w-3xl",
};

export const headerClasses = [
  "relative shrink-0",
  "space-y-1.5",
  "border-b border-border",
  "px-6 py-5",
].join(" ");

export const titleClasses = [
  "font-heading",
  "text-heading-md font-semibold",
  "text-text-primary",
].join(" ");

export const descriptionClasses = [
  "font-body text-body-sm",
  "text-text-secondary",
  "leading-relaxed",
].join(" ");

export const bodyClasses = ["min-w-0", "px-6 py-5"].join(" ");

export const footerClasses = [
  "flex shrink-0 flex-wrap",
  "items-center justify-end gap-2",
  "border-t border-border",
  "bg-background",
  "px-6 py-4",
].join(" ");

export const closeButtonClasses = ["absolute right-3 top-3 z-10"].join(" ");
