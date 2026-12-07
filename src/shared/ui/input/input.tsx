import { cn } from "@shared/lib/cn";
import { forwardRef } from "react";

import {
  baseClasses,
  endAdornmentClasses,
  endIconClasses,
  iconSizeClasses,
  inputClasses,
  radiusClasses,
  sizeClasses,
  startIconClasses,
} from "./input.styles";
import type { InputProps } from "./input.types";

export const Input = forwardRef<HTMLInputElement, InputProps>(function Input(
  {
    size = "md",
    radius = "sm",
    type = "text",
    startIcon,
    endIcon,
    endAdornment,
    invalid = false,
    disabled,
    readOnly,
    className,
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

  const classes = cn(
    baseClasses,
    sizeClasses[size],
    radiusClasses[radius],
    className,
  );

  return (
    <div
      data-disabled={disabled ? "true" : undefined}
      data-readonly={readOnly ? "true" : undefined}
      data-invalid={isInvalid ? "true" : undefined}
      className={classes}
    >
      {startIcon != null && (
        <span
          aria-hidden="true"
          className={cn(startIconClasses, iconSizeClasses[size])}
        >
          {startIcon}
        </span>
      )}

      <input
        {...props}
        ref={ref}
        type={type}
        disabled={disabled}
        readOnly={readOnly}
        aria-invalid={invalid ? true : ariaInvalid}
        className={inputClasses}
      />

      {endIcon != null && (
        <span
          aria-hidden="true"
          className={cn(endIconClasses, iconSizeClasses[size])}
        >
          {endIcon}
        </span>
      )}

      {endAdornment != null && (
        <span className={endAdornmentClasses}>{endAdornment}</span>
      )}
    </div>
  );
});
