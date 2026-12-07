import { cn } from "@shared/lib/cn";
import {
  CircleAlert,
  CircleCheck,
  Info,
  type LucideIcon,
  TriangleAlert,
} from "lucide-react";
import type { ReactNode } from "react";

export type AlertVariant = "success" | "warning" | "error" | "info";

export interface AlertProps {
  variant?: AlertVariant;
  title?: string;
  children?: ReactNode;
  icon?: ReactNode;
  className?: string;
}

const variantConfig: Record<
  AlertVariant,
  {
    icon: LucideIcon;
    className: string;
  }
> = {
  success: {
    icon: CircleCheck,
    className: "border-success/25 bg-success-soft text-success",
  },
  warning: {
    icon: TriangleAlert,
    className: "border-warning/25 bg-warning-soft text-warning",
  },
  error: {
    icon: CircleAlert,
    className: "border-error/25 bg-error-soft text-error",
  },
  info: {
    icon: Info,
    className: "border-info/25 bg-info-soft text-info",
  },
};

export function Alert({
  variant = "info",
  title,
  children,
  icon,
  className,
}: AlertProps) {
  const config = variantConfig[variant];
  const Icon = config.icon;

  return (
    <div
      role={variant === "error" ? "alert" : "status"}
      className={cn(
        "flex min-w-0 items-start gap-3",
        "rounded-sm border p-3",
        "font-body text-body-sm",
        config.className,
        className,
      )}
    >
      <span aria-hidden="true" className="mt-0.5 flex shrink-0">
        {icon ?? <Icon size={18} />}
      </span>

      <div className="min-w-0 flex-1 space-y-1">
        {title && <p className="font-semibold">{title}</p>}

        {children && <div className="leading-relaxed">{children}</div>}
      </div>
    </div>
  );
}
