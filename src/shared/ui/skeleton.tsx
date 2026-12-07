import { cn } from "@shared/lib/cn";
import type { ComponentPropsWithoutRef } from "react";

export type SkeletonProps = ComponentPropsWithoutRef<"div">;

export function Skeleton({ className, ...props }: SkeletonProps) {
  return (
    <div
      {...props}
      aria-hidden="true"
      className={cn(
        "rounded-sm bg-border",
        "motion-safe:animate-pulse",
        className,
      )}
    />
  );
}
