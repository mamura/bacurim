export interface PaginationProps {
  page: number;
  last: number;
  total: number;
  onPage: (page: number) => void;
  disabled?: boolean;
  className?: string;
}

export type PaginationItem = number | "ellipsis";
