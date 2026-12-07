import { formatMoney, natureLabels } from "@shared/financial/values";
import { cn } from "@shared/lib/cn";
import { ArrowDownRight, ArrowUpRight } from "lucide-react";

export interface EconomicValueProps {
  amount: string;
  nature: keyof typeof natureLabels;
  className?: string;
}

const natureConfig = {
  income: {
    icon: ArrowUpRight,
    color: "text-success",
    description: "Impacto econômico positivo",
  },
  cost: {
    icon: ArrowDownRight,
    color: "text-error",
    description: "Impacto econômico negativo",
  },
  expense: {
    icon: ArrowDownRight,
    color: "text-error",
    description: "Impacto econômico negativo",
  },
} satisfies Record<
  keyof typeof natureLabels,
  {
    icon: typeof ArrowUpRight;
    color: string;
    description: string;
  }
>;

export function EconomicValue({
  amount,
  nature,
  className,
}: EconomicValueProps) {
  const config = natureConfig[nature];

  if (!config) {
    return (
      <span
        className={cn(
          "whitespace-nowrap font-medium tabular-nums",
          "text-text-primary",
          className,
        )}
      >
        {formatMoney(amount)}
      </span>
    );
  }

  const Icon = config.icon;

  return (
    <span
      title={config.description}
      className={cn(
        "inline-flex items-center justify-end gap-2",
        "whitespace-nowrap font-medium tabular-nums",
        config.color,
        className,
      )}
    >
      <Icon size={16} aria-hidden="true" className="shrink-0" />

      <span className="sr-only">{config.description}:</span>

      <span>{formatMoney(amount)}</span>
    </span>
  );
}
