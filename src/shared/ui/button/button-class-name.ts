import { cn } from "@shared/lib/cn";

import {
  baseClasses,
  colorClasses,
  iconSizeClasses,
  radiusClasses,
  sizeClasses,
} from "./button.styles";
import type {
  ButtonColor,
  ButtonRadius,
  ButtonSize,
  ButtonVariant,
} from "./button.types";

interface ButtonClassNameOptions {
  variant?: ButtonVariant;
  color?: ButtonColor;
  size?: ButtonSize;
  radius?: ButtonRadius;
  fullWidth?: boolean;
  iconOnly?: boolean;
  className?: string;
}

export function buttonClassName({
  variant = "solid",
  color = "primary",
  size = "md",
  radius = "sm",
  fullWidth = false,
  iconOnly = false,
  className,
}: ButtonClassNameOptions = {}): string {
  return cn(
    baseClasses,
    iconOnly ? iconSizeClasses[size] : sizeClasses[size],
    radiusClasses[radius],
    colorClasses[color][variant],
    fullWidth && "w-full",
    className,
  );
}
