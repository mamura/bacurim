import { cn } from "@shared/lib/cn";
import { LoaderCircle } from "lucide-react";

import { spinnerSizeClasses } from "./button.styles";
import type { ButtonProps } from "./button.types";
import { buttonClassName } from "./button-class-name";

export function Button({
  variant = "solid",
  color = "primary",
  size = "md",
  radius = "sm",
  fullWidth = false,
  loading = false,
  loadingText,
  startIcon,
  endIcon,
  iconOnly = false,
  disabled = false,
  type = "button",
  className,
  children,
  ref,
  ...props
}: ButtonProps) {
  const isDisabled = disabled || loading;

  const classes = buttonClassName({
    variant,
    color,
    size,
    radius,
    fullWidth,
    iconOnly,
    className,
  });

  return (
    <button
      {...props}
      ref={ref}
      type={type}
      className={classes}
      disabled={isDisabled}
      aria-busy={loading || undefined}
    >
      {loading ? (
        <>
          <LoaderCircle
            aria-hidden="true"
            className={cn(
              spinnerSizeClasses[size],
              "shrink-0 motion-safe:animate-spin",
            )}
          />

          {!iconOnly && <span>{loadingText ?? children}</span>}
        </>
      ) : iconOnly ? (
        <span aria-hidden="true" className="flex items-center justify-center">
          {children ?? startIcon ?? endIcon}
        </span>
      ) : (
        <>
          {startIcon != null && (
            <span aria-hidden="true" className="flex shrink-0 items-center">
              {startIcon}
            </span>
          )}

          {children}

          {endIcon != null && (
            <span aria-hidden="true" className="flex shrink-0 items-center">
              {endIcon}
            </span>
          )}
        </>
      )}
    </button>
  );
}
