"use client";

import { cn } from "@shared/lib/cn";
import { Button } from "@shared/ui/button";
import {
  ChevronLeft,
  ChevronRight,
  ChevronsLeft,
  ChevronsRight,
} from "lucide-react";

import type { PaginationProps } from "./pagination.types";
import { getPaginationItems } from "./pagination.utils";

export function Pagination({
  page,
  last,
  total,
  onPage,
  disabled = false,
  className,
}: PaginationProps) {
  const lastPage = Math.max(1, last);

  const currentPage = Math.min(Math.max(1, page), lastPage);

  const items = getPaginationItems(currentPage, lastPage);

  const isFirstPage = currentPage <= 1;
  const isLastPage = currentPage >= lastPage;

  function handlePage(nextPage: number) {
    if (
      disabled ||
      nextPage < 1 ||
      nextPage > lastPage ||
      nextPage === currentPage
    ) {
      return;
    }

    onPage(nextPage);
  }

  return (
    <nav
      aria-label="Paginação"
      className={cn(
        "flex w-full flex-wrap items-center",
        "justify-between gap-3",
        className,
      )}
    >
      <span className="body-sm text-text-secondary tabular-nums">
        Página {currentPage} de {lastPage}
        <span aria-hidden="true"> · </span>
        {total} {total === 1 ? "registro" : "registros"}
      </span>

      <div className="flex max-w-full flex-wrap items-center gap-1">
        <Button
          variant="ghost"
          color="neutral"
          size="sm"
          iconOnly
          disabled={disabled || isFirstPage}
          aria-label="Primeira página"
          title="Primeira página"
          onClick={() => handlePage(1)}
        >
          <ChevronsLeft size={16} />
        </Button>

        <Button
          variant="ghost"
          color="neutral"
          size="sm"
          iconOnly
          disabled={disabled || isFirstPage}
          aria-label="Página anterior"
          title="Página anterior"
          onClick={() => handlePage(currentPage - 1)}
        >
          <ChevronLeft size={16} />
        </Button>

        {items.map((item, index) => {
          if (item === "ellipsis") {
            return (
              <span
                key={`ellipsis-${index}`}
                aria-hidden="true"
                className={cn(
                  "flex size-8 items-center",
                  "justify-center",
                  "body-sm text-text-secondary",
                )}
              >
                ...
              </span>
            );
          }

          const isCurrentPage = item === currentPage;

          return (
            <Button
              key={item}
              variant={isCurrentPage ? "solid" : "ghost"}
              color={isCurrentPage ? "primary" : "neutral"}
              size="sm"
              disabled={disabled}
              aria-current={isCurrentPage ? "page" : undefined}
              aria-label={`Página ${item}`}
              title={`Página ${item}`}
              onClick={() => handlePage(item)}
              className={cn(
                "min-w-8 px-2 tabular-nums",
                isCurrentPage && "cursor-default",
              )}
            >
              {item}
            </Button>
          );
        })}

        <Button
          variant="ghost"
          color="neutral"
          size="sm"
          iconOnly
          disabled={disabled || isLastPage}
          aria-label="Próxima página"
          title="Próxima página"
          onClick={() => handlePage(currentPage + 1)}
        >
          <ChevronRight size={16} />
        </Button>

        <Button
          variant="ghost"
          color="neutral"
          size="sm"
          iconOnly
          disabled={disabled || isLastPage}
          aria-label="Última página"
          title="Última página"
          onClick={() => handlePage(lastPage)}
        >
          <ChevronsRight size={16} />
        </Button>
      </div>
    </nav>
  );
}
