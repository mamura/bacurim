"use client";

import { cn } from "@shared/lib/cn";
import type { ReactNode } from "react";

import {
  Table,
  TableBody,
  TableCaption,
  TableHead,
  TableHeader,
  TableRow,
} from "./table";
import type { TableAlign, TableProps } from "./table.types";

export type DataTableHeader =
  | string
  | {
      label: string;
      align?: TableAlign;
      className?: string;
    };

export interface DataTableProps extends Omit<
  TableProps,
  "children" | "caption"
> {
  caption: string;
  headers: readonly DataTableHeader[];
  children: ReactNode;
  containerClassName?: string;
}

export function DataTable({
  caption,
  headers,
  children,
  containerClassName,
  density = "default",
  variant = "default",
  hoverable = true,
  ...props
}: DataTableProps) {
  return (
    <div
      role="region"
      aria-label={caption}
      tabIndex={0}
      className={cn(
        "min-w-0 max-w-full overflow-x-auto",
        "focus-visible:outline-2",
        "focus-visible:-outline-offset-2",
        "focus-visible:outline-primary",
        containerClassName,
      )}
    >
      <Table
        {...props}
        density={density}
        variant={variant}
        hoverable={hoverable}
      >
        <TableCaption className="sr-only">{caption}</TableCaption>

        <TableHeader>
          <TableRow>
            {headers.map((header, index) => {
              const column =
                typeof header === "string" ? { label: header } : header;

              return (
                <TableHead
                  key={`${column.label}-${index}`}
                  scope="col"
                  align={column.align ?? "left"}
                  className={column.className}
                >
                  {column.label}
                </TableHead>
              );
            })}
          </TableRow>
        </TableHeader>

        <TableBody>{children}</TableBody>
      </Table>
    </div>
  );
}
