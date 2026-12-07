import type { PaginationItem } from "./pagination.types";

export function getPaginationItems(
  page: number,
  last: number,
): PaginationItem[] {
  if (last <= 0) {
    return [];
  }

  if (last <= 7) {
    return Array.from({ length: last }, (_, index) => index + 1);
  }

  if (page <= 4) {
    return [1, 2, 3, 4, 5, "ellipsis", last];
  }

  if (page >= last - 3) {
    return [1, "ellipsis", last - 4, last - 3, last - 2, last - 1, last];
  }

  return [1, "ellipsis", page - 1, page, page + 1, "ellipsis", last];
}
