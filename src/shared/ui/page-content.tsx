import type { ReactNode } from "react";

import type { BreadcrumbItem } from "./breadcrumb";
import { Breadcrumb } from "./breadcrumb";

export type PageContentSize = "full" | "default" | "compact";

interface PageContentProps {
  title: string;
  description?: string;
  actions?: ReactNode;
  breadcrumbs?: readonly BreadcrumbItem[];
  size?: PageContentSize;
  children: ReactNode;
}

const sizeClasses: Record<PageContentSize, string> = {
  full: "max-w-none",
  default: "max-w-6xl",
  compact: "max-w-3xl",
};

export function PageContent({
  title,
  description,
  actions,
  breadcrumbs,
  size = "full",
  children,
}: PageContentProps) {
  return (
    <section
      className={`mx-auto w-full min-w-0 px-4 py-6 sm:px-6 lg:px-8 ${sizeClasses[size]}`}
    >
      <header className="mb-6 space-y-4">
        {breadcrumbs && breadcrumbs.length > 0 && (
          <Breadcrumb items={breadcrumbs} />
        )}

        <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
          <div className="min-w-0 flex-1">
            <h1 className="heading-lg break-words">{title}</h1>

            {description && (
              <p className="body-md mt-2 max-w-3xl text-slate-500">
                {description}
              </p>
            )}
          </div>

          {actions && (
            <div className="flex flex-wrap items-center gap-2 sm:shrink-0">
              {actions}
            </div>
          )}
        </div>
      </header>

      <div className="min-w-0 space-y-6">{children}</div>
    </section>
  );
}
