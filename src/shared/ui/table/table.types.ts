import type {
  HTMLAttributes,
  TableHTMLAttributes,
  TdHTMLAttributes,
  ThHTMLAttributes,
} from "react";

export type TableDensity = "compact" | "default" | "comfortable";

export type TableVariant = "default" | "bordered";

export type TableColor = "neutral" | "success" | "warning" | "error" | "info";

export type TableAlign = "left" | "center" | "right";

export interface TableProps extends TableHTMLAttributes<HTMLTableElement> {
  density?: TableDensity;
  variant?: TableVariant;
  striped?: boolean;
  stripeColor?: TableColor;
  hoverable?: boolean;
  hoverColor?: TableColor;
}

export type TableHeaderProps = HTMLAttributes<HTMLTableSectionElement>;

export type TableBodyProps = HTMLAttributes<HTMLTableSectionElement>;

export type TableFooterProps = HTMLAttributes<HTMLTableSectionElement>;

export interface TableRowProps extends HTMLAttributes<HTMLTableRowElement> {
  selected?: boolean;
  highlight?: TableColor;
  interactive?: boolean;
}

export interface TableHeadProps extends ThHTMLAttributes<HTMLTableCellElement> {
  align?: TableAlign;
  highlight?: TableColor;
}

export interface TableCellProps extends TdHTMLAttributes<HTMLTableCellElement> {
  align?: TableAlign;
  highlight?: TableColor;
}

export type TableCaptionProps = HTMLAttributes<HTMLTableCaptionElement>;

export interface TableContextValue {
  density: TableDensity;
  variant: TableVariant;
  striped: boolean;
  stripeColor: TableColor;
  hoverable: boolean;
  hoverColor: TableColor;
}
