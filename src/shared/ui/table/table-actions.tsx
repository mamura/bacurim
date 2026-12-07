import { cn } from "@shared/lib/cn";
import type { ComponentPropsWithoutRef } from "react";

export function TableActions({
  className,
  children,
  ...props
}: ComponentPropsWithoutRef<"div">) {
  return (
    <div
      {...props}
      role="group"
      aria-label={props["aria-label"] ?? "Ações do registro"}
      className={cn(
        "flex items-center justify-center",
        "gap-1 whitespace-nowrap",
        className,
      )}
    >
      {children}
    </div>
  );
}
