"use client";

import { cn } from "@shared/lib/cn";
import type { ReactNode } from "react";
import { useId } from "react";

export interface FormFieldControlProps {
  id: string;
  required: boolean;
  "aria-invalid": boolean;
  "aria-describedby"?: string;
}

export interface FormFieldProps {
  id?: string;
  label: string;
  description?: string;
  error?: string;
  required?: boolean;
  className?: string;
  children: (props: FormFieldControlProps) => ReactNode;
}

export function FormField({
  id,
  label,
  description,
  error,
  required = false,
  className,
  children,
}: FormFieldProps) {
  const generatedId = useId();

  const fieldId = id ?? generatedId;

  const descriptionId = description ? `${fieldId}-description` : undefined;

  const errorId = error ? `${fieldId}-error` : undefined;

  const describedBy =
    [descriptionId, errorId].filter(Boolean).join(" ") || undefined;

  return (
    <div className={cn("min-w-0 space-y-1.5", className)}>
      <label
        htmlFor={fieldId}
        className="body-sm font-medium text-text-primary"
      >
        {label}

        {required && (
          <span aria-hidden="true" className="ml-1 text-error">
            *
          </span>
        )}
      </label>

      {children({
        id: fieldId,
        required,
        "aria-invalid": Boolean(error),
        "aria-describedby": describedBy,
      })}

      {error && (
        <p id={errorId} className="body-sm text-error">
          {error}
        </p>
      )}

      {description && (
        <p id={descriptionId} className="body-sm text-text-secondary">
          {description}
        </p>
      )}
    </div>
  );
}
