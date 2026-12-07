import { cn } from "@shared/lib/cn";
import { Inbox } from "lucide-react";
import type { ReactNode } from "react";

export interface EmptyStateProps {
  title: string;
  description?: string;
  icon?: ReactNode;
  children?: ReactNode;
  headingLevel?: 1 | 2 | 3;
  className?: string;
}

export function EmptyState({
  title,
  description,
  icon = <Inbox size={24} />,
  children,
  headingLevel = 3,
  className,
}: EmptyStateProps) {
  const Heading = `h${headingLevel}` as const;

  return (
    <div
      className={cn(
        "flex min-w-0 flex-col items-center",
        "justify-center gap-3 px-6 py-10",
        "text-center",
        className,
      )}
    >
      <div
        aria-hidden="true"
        className={cn(
          "flex size-12 shrink-0",
          "items-center justify-center",
          "rounded-full bg-background",
          "text-text-secondary",
        )}
      >
        {icon}
      </div>

      <div role="status" className="max-w-md space-y-1.5">
        <Heading className="font-heading text-heading-sm font-semibold text-text-primary">
          {title}
        </Heading>

        {description && (
          <p className="body-md text-text-secondary">{description}</p>
        )}
      </div>

      {children && (
        <div className="mt-2 flex flex-wrap items-center justify-center gap-2">
          {children}
        </div>
      )}
    </div>
  );
}
