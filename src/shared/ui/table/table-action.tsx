import { Button, buttonClassName, type ButtonColor } from "@shared/ui/button";
import Link from "next/link";
import {
  type ComponentPropsWithoutRef,
  type ForwardedRef,
  forwardRef,
  type ReactNode,
} from "react";

interface TableActionBaseProps {
  label: string;
  icon: ReactNode;
  color?: ButtonColor;
  className?: string;
}

interface TableActionLinkProps
  extends
    TableActionBaseProps,
    Omit<
      ComponentPropsWithoutRef<typeof Link>,
      "children" | "className" | "color" | "href" | "onClick"
    > {
  href: ComponentPropsWithoutRef<typeof Link>["href"];
  onClick?: never;
  disabled?: never;
  loading?: never;
}

interface TableActionButtonProps
  extends
    TableActionBaseProps,
    Omit<
      ComponentPropsWithoutRef<"button">,
      "children" | "className" | "color"
    > {
  href?: never;
  loading?: boolean;
}

export type TableActionProps = TableActionLinkProps | TableActionButtonProps;

const linkHoverClasses: Record<ButtonColor, string> = {
  primary: "hover:bg-primary-soft",
  secondary: "hover:bg-secondary-soft",
  success: "hover:bg-success-soft",
  warning: "hover:bg-warning-soft",
  error: "hover:bg-error-soft",
  info: "hover:bg-info-soft",
  neutral: "hover:bg-background",
};

export const TableAction = forwardRef<
  HTMLButtonElement | HTMLAnchorElement,
  TableActionProps
>(function TableAction(props, ref) {
  if (props.href !== undefined) {
    const {
      label,
      icon,
      color = "neutral",
      className,
      href,
      ...linkProps
    } = props;

    return (
      <Link
        {...linkProps}
        ref={ref as ForwardedRef<HTMLAnchorElement>}
        href={href}
        title={label}
        aria-label={label}
        className={buttonClassName({
          variant: "ghost",
          color,
          size: "sm",
          iconOnly: true,
          className: [linkHoverClasses[color], className]
            .filter(Boolean)
            .join(" "),
        })}
      >
        <span aria-hidden="true" className="flex items-center justify-center">
          {icon}
        </span>
      </Link>
    );
  }

  const {
    label,
    icon,
    color = "neutral",
    className,
    loading,
    type = "button",
    ...buttonProps
  } = props;

  return (
    <Button
      {...buttonProps}
      ref={ref as ForwardedRef<HTMLButtonElement>}
      type={type}
      variant="ghost"
      color={color}
      size="sm"
      iconOnly
      title={label}
      aria-label={label}
      loading={loading}
      className={className}
    >
      {icon}
    </Button>
  );
});
