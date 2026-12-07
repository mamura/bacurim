"use client";

import { cn } from "@shared/lib/cn";
import { ChevronDown } from "lucide-react";
import { useId, useState } from "react";

import { Card, CardHeader, CardTitle } from "./card";
import { collapsibleTriggerClasses } from "./card.styles";
import type { CollapsibleCardProps } from "./card.types";

export function CollapsibleCard({
  title,
  icon,
  children,
  defaultExpanded = true,
  className,
  ...props
}: CollapsibleCardProps) {
  const id = useId();

  const [expanded, setExpanded] = useState(defaultExpanded);

  const triggerId = `${id}-trigger`;
  const contentId = `${id}-content`;

  return (
    <Card
      {...props}
      className={className}
      aria-labelledby={triggerId}
      data-state={expanded ? "open" : "closed"}
    >
      <CardHeader
        className={cn(
          "block min-h-0 p-0",
          !expanded && "rounded-b-md border-b-0",
        )}
      >
        <CardTitle>
          <button
            id={triggerId}
            type="button"
            aria-expanded={expanded}
            aria-controls={contentId}
            onClick={() => {
              setExpanded((current) => !current);
            }}
            className={cn(
              collapsibleTriggerClasses,
              !expanded && "rounded-b-md",
            )}
          >
            <span className="flex min-w-0 items-center gap-2">
              {icon != null && (
                <span
                  aria-hidden="true"
                  className="flex shrink-0 items-center text-text-secondary"
                >
                  {icon}
                </span>
              )}

              <span className="truncate">{title}</span>
            </span>

            <ChevronDown
              aria-hidden="true"
              className={cn(
                "size-4 shrink-0",
                "text-text-secondary",
                "motion-safe:transition-transform",
                "motion-safe:duration-150",
                expanded && "rotate-180",
              )}
            />
          </button>
        </CardTitle>
      </CardHeader>

      <div
        id={contentId}
        hidden={!expanded}
        role="region"
        aria-labelledby={triggerId}
      >
        {children}
      </div>
    </Card>
  );
}
