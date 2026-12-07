import type { TableAlign, TableColor, TableDensity } from "./table.types";

export const tableClasses = [
  "w-full border-collapse caption-bottom",
  "font-body text-body-md",
  "text-text-primary",
].join(" ");

export const headerClasses = [
  "bg-background",
  "[&_tr]:border-b",
  "[&_tr]:border-border",
].join(" ");

export const bodyClasses = ["[&_tr:last-child]:border-b-0"].join(" ");

export const footerClasses = [
  "border-t border-border",
  "bg-background font-medium",
].join(" ");

export const rowClasses = [
  "border-b border-border",
  "motion-safe:transition-colors",
  "motion-safe:duration-150",
].join(" ");

export const interactiveRowClasses = [
  "cursor-pointer",
  "focus-visible:outline-2",
  "focus-visible:outline-offset-[-2px]",
  "focus-visible:outline-primary",
].join(" ");

export const headClasses = [
  "align-middle",
  "font-medium text-body-sm",
  "text-text-secondary",
].join(" ");

export const cellClasses = ["align-middle", "text-body-md"].join(" ");

export const captionClasses = ["mt-3", "text-body-sm text-text-secondary"].join(
  " ",
);

export const tableLinkStyle = [
  "font-medium text-primary",
  "no-underline underline-offset-4",
  "hover:underline",
  "focus-visible:outline-2",
  "focus-visible:outline-offset-2",
  "focus-visible:outline-primary",
].join(" ");

export const densityClasses: Record<TableDensity, string> = {
  compact: "h-9 px-3 py-1.5",
  default: "h-11 px-4 py-2",
  comfortable: "h-14 px-5 py-3",
};

export const headDensityClasses: Record<TableDensity, string> = {
  compact: "h-8 px-3 py-1.5",
  default: "h-10 px-4 py-2",
  comfortable: "h-12 px-5 py-3",
};

export const alignClasses: Record<TableAlign, string> = {
  left: "text-left",
  center: "text-center",
  right: "text-right",
};

export const highlightClasses: Record<TableColor, string> = {
  neutral: "bg-background",
  success: "bg-success-soft",
  warning: "bg-warning-soft",
  error: "bg-error-soft",
  info: "bg-info-soft",
};

export const hoverClasses: Record<TableColor, string> = {
  neutral: "hover:bg-background",
  success: "hover:bg-success-soft",
  warning: "hover:bg-warning-soft",
  error: "hover:bg-error-soft",
  info: "hover:bg-info-soft",
};

export const stripeClasses: Record<TableColor, string> = {
  neutral: "even:bg-background",
  success: "even:bg-success-soft",
  warning: "even:bg-warning-soft",
  error: "even:bg-error-soft",
  info: "even:bg-info-soft",
};
