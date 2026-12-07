import type { InputHTMLAttributes, ReactNode } from "react";

export type InputSize = "sm" | "md" | "lg";

export type InputRadius = "none" | "sm" | "md" | "lg" | "full";

export type InputType = NonNullable<
  InputHTMLAttributes<HTMLInputElement>["type"]
>;

export interface InputProps extends Omit<
  InputHTMLAttributes<HTMLInputElement>,
  "size" | "type"
> {
  size?: InputSize;
  radius?: InputRadius;
  type?: InputType;
  startIcon?: ReactNode;
  endIcon?: ReactNode;
  endAdornment?: ReactNode;
  invalid?: boolean;
}
