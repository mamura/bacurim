"use client";

import { cn } from "@shared/lib/cn";
import { createContext, forwardRef, useContext } from "react";

import {
  alignClasses,
  bodyClasses,
  captionClasses,
  cellClasses,
  densityClasses,
  footerClasses,
  headClasses,
  headDensityClasses,
  headerClasses,
  highlightClasses,
  hoverClasses,
  interactiveRowClasses,
  rowClasses,
  stripeClasses,
  tableClasses,
} from "./table.styles";
import type {
  TableBodyProps,
  TableCaptionProps,
  TableCellProps,
  TableContextValue,
  TableFooterProps,
  TableHeaderProps,
  TableHeadProps,
  TableProps,
  TableRowProps,
} from "./table.types";

/* Context */

const TableContext = createContext<TableContextValue>({
  density: "default",
  variant: "default",
  striped: false,
  stripeColor: "neutral",
  hoverable: true,
  hoverColor: "neutral",
});

/* Table */

export const Table = forwardRef<HTMLTableElement, TableProps>(function Table(
  {
    density = "default",
    variant = "default",
    striped = false,
    stripeColor = "neutral",
    hoverable = true,
    hoverColor = "neutral",
    className,
    children,
    ...props
  },
  ref,
) {
  return (
    <TableContext.Provider
      value={{
        density,
        variant,
        striped,
        stripeColor,
        hoverable,
        hoverColor,
      }}
    >
      <table
        {...props}
        ref={ref}
        className={cn(
          tableClasses,
          variant === "bordered" && "border border-border",
          className,
        )}
      >
        {children}
      </table>
    </TableContext.Provider>
  );
});

/* TableHeader */

export const TableHeader = forwardRef<
  HTMLTableSectionElement,
  TableHeaderProps
>(function TableHeader({ className, ...props }, ref) {
  return (
    <thead {...props} ref={ref} className={cn(headerClasses, className)} />
  );
});

/* TableBody */

export const TableBody = forwardRef<HTMLTableSectionElement, TableBodyProps>(
  function TableBody({ className, ...props }, ref) {
    return (
      <tbody {...props} ref={ref} className={cn(bodyClasses, className)} />
    );
  },
);

/* TableFooter */

export const TableFooter = forwardRef<
  HTMLTableSectionElement,
  TableFooterProps
>(function TableFooter({ className, ...props }, ref) {
  return (
    <tfoot {...props} ref={ref} className={cn(footerClasses, className)} />
  );
});

/* TableRow */

export const TableRow = forwardRef<HTMLTableRowElement, TableRowProps>(
  function TableRow(
    {
      selected = false,
      highlight,
      interactive = false,
      className,
      onClick,
      onKeyDown,
      tabIndex,
      ...props
    },
    ref,
  ) {
    const { striped, stripeColor, hoverable, hoverColor, variant } =
      useContext(TableContext);

    const isInteractive = interactive || Boolean(onClick);

    const handleKeyDown: TableRowProps["onKeyDown"] = (event) => {
      onKeyDown?.(event);

      if (
        event.defaultPrevented ||
        event.target !== event.currentTarget ||
        !isInteractive ||
        !onClick
      ) {
        return;
      }

      if (event.key === "Enter" || event.key === " ") {
        event.preventDefault();
        event.currentTarget.click();
      }
    };

    return (
      <tr
        {...props}
        ref={ref}
        aria-selected={selected || undefined}
        tabIndex={isInteractive ? (tabIndex ?? 0) : tabIndex}
        onClick={onClick}
        onKeyDown={handleKeyDown}
        className={cn(
          rowClasses,

          variant === "bordered" && "[&>td]:border [&>td]:border-border",

          striped && !selected && !highlight && stripeClasses[stripeColor],

          hoverable && !selected && !highlight && hoverClasses[hoverColor],

          highlight && highlightClasses[highlight],

          selected && "bg-primary-soft",

          isInteractive && interactiveRowClasses,

          className,
        )}
      />
    );
  },
);

/* TableHead */

export const TableHead = forwardRef<HTMLTableCellElement, TableHeadProps>(
  function TableHead(
    { align = "left", highlight, className, scope = "col", ...props },
    ref,
  ) {
    const { density, variant } = useContext(TableContext);

    return (
      <th
        {...props}
        ref={ref}
        scope={scope}
        className={cn(
          headClasses,
          headDensityClasses[density],
          alignClasses[align],

          variant === "bordered" && "border border-border",

          highlight && highlightClasses[highlight],

          className,
        )}
      />
    );
  },
);

/* TableCell */

export const TableCell = forwardRef<HTMLTableCellElement, TableCellProps>(
  function TableCell({ align = "left", highlight, className, ...props }, ref) {
    const { density, variant } = useContext(TableContext);

    return (
      <td
        {...props}
        ref={ref}
        className={cn(
          cellClasses,
          densityClasses[density],
          alignClasses[align],

          variant === "bordered" && "border border-border",

          highlight && highlightClasses[highlight],

          className,
        )}
      />
    );
  },
);

/* TableCaption */

export const TableCaption = forwardRef<
  HTMLTableCaptionElement,
  TableCaptionProps
>(function TableCaption({ className, ...props }, ref) {
  return (
    <caption {...props} ref={ref} className={cn(captionClasses, className)} />
  );
});
