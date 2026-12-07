import { cn } from "@shared/lib/cn";
import { ChevronDown } from "lucide-react";
import { forwardRef, type SelectHTMLAttributes } from "react";

import { radiusClasses, sizeClasses, triggerClasses } from "./select.styles";
import type { SelectRadius, SelectSize } from "./select.types";

export interface NativeSelectProps extends Omit<
  SelectHTMLAttributes<HTMLSelectElement>,
  "size"
> {
  size?: SelectSize;
  radius?: SelectRadius;
  invalid?: boolean;
}

export const NativeSelect = forwardRef<HTMLSelectElement, NativeSelectProps>(
  function NativeSelect(
    {
      size = "md",
      radius = "sm",
      invalid = false,
      disabled,
      className,
      children,
      "aria-invalid": ariaInvalid,
      ...props
    },
    ref,
  ) {
    const isInvalid =
      invalid ||
      ariaInvalid === true ||
      ariaInvalid === "true" ||
      ariaInvalid === "grammar" ||
      ariaInvalid === "spelling";

    return (
      <div className="relative min-w-0">
        <select
          {...props}
          ref={ref}
          disabled={disabled}
          aria-invalid={invalid ? true : ariaInvalid}
          data-invalid={isInvalid ? "true" : undefined}
          className={cn(
            triggerClasses,
            sizeClasses[size],
            radiusClasses[radius],
            "block appearance-none pr-10",
            className,
          )}
        >
          {children}
        </select>

        <ChevronDown
          size={16}
          aria-hidden="true"
          className={cn(
            "pointer-events-none absolute",
            "right-3 top-1/2 -translate-y-1/2",
            "text-text-secondary",
            disabled && "opacity-50",
          )}
        />
      </div>
    );
  },
);
