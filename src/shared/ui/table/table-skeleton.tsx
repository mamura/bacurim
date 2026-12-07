"use client";

import { Skeleton } from "@shared/ui/skeleton";

import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "./table";
import type { TableDensity } from "./table.types";

export interface TableSkeletonProps {
  columns?: number;
  rows?: number;
  density?: TableDensity;
  label?: string;
}

export function TableSkeleton({
  columns = 6,
  rows = 5,
  density = "default",
  label = "Carregando registros...",
}: TableSkeletonProps) {
  const columnItems = Array.from({
    length: columns,
  });

  const rowItems = Array.from({
    length: rows,
  });

  return (
    <div role="status" aria-busy="true" className="max-w-full overflow-x-auto">
      <span className="sr-only">{label}</span>

      <Table aria-hidden="true" density={density} hoverable={false}>
        <TableHeader>
          <TableRow>
            {columnItems.map((_, index) => (
              <TableHead key={index}>
                <Skeleton className="h-3 w-3/4 min-w-12" />
              </TableHead>
            ))}
          </TableRow>
        </TableHeader>

        <TableBody>
          {rowItems.map((_, rowIndex) => (
            <TableRow key={rowIndex}>
              {columnItems.map((_, columnIndex) => (
                <TableCell key={columnIndex}>
                  <Skeleton
                    className={
                      columnIndex === 0
                        ? "h-3.5 w-4/5 min-w-24"
                        : "h-3.5 w-3/4 min-w-12"
                    }
                  />
                </TableCell>
              ))}
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
}
