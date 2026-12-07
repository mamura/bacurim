import type { CardVariant } from "./card.types";

export const baseClasses = [
  "flex min-w-0 flex-col",
  "rounded-md",
  "text-text-primary",
].join(" ");

export const variantClasses: Record<CardVariant, string> = {
  outlined: "border border-border bg-surface",
  elevated: "border border-border bg-surface shadow-md",
  filled: "bg-background",
};

export const headerClasses = [
  "flex min-h-11 flex-wrap items-center",
  "justify-between gap-2",
  "rounded-t-md",
  "border-b border-border",
  "px-4 py-2",
].join(" ");

export const titleClasses = [
  "font-heading",
  "text-body-md font-semibold",
  "text-text-primary",
].join(" ");

export const descriptionClasses = ["body-sm", "text-text-secondary"].join(" ");

export const contentClasses = ["min-w-0", "p-4"].join(" ");

export const footerClasses = [
  "flex min-h-12 flex-wrap items-center",
  "justify-between gap-3",
  "rounded-b-md",
  "border-t border-border",
  "bg-background",
  "px-4 py-2",
  "body-sm text-text-secondary",
].join(" ");

export const collapsibleTriggerClasses = [
  "flex min-h-11 w-full items-center",
  "justify-between gap-3",
  "rounded-t-md",
  "px-4 py-2",
  "cursor-pointer text-left",
  "motion-safe:transition-colors",
  "motion-safe:duration-150",
  "hover:bg-background",
  "focus-visible:outline-2",
  "focus-visible:-outline-offset-2",
  "focus-visible:outline-primary",
].join(" ");
