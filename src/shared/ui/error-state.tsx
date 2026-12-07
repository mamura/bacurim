import { cn } from "@shared/lib/cn";
import { CircleAlert } from "lucide-react";
import type { ReactNode } from "react";

export interface ErrorStateProps {
  title: string;
  description?: string;
  children?: ReactNode;
  headingLevel?: 1 | 2 | 3;
  className?: string;
}

export function ErrorState({
  title,
  description,
  children,
  headingLevel = 3,
  className,
}: ErrorStateProps) {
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
          "rounded-full bg-error-soft",
          "text-error",
        )}
      >
        <CircleAlert size={24} />
      </div>

      <div role="alert" className="max-w-md space-y-1.5">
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
