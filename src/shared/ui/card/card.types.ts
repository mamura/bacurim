import type { HTMLAttributes, ReactNode } from "react";

export type CardVariant = "outlined" | "elevated" | "filled";

export interface CardProps extends HTMLAttributes<HTMLDivElement> {
  variant?: CardVariant;
}

export type CardHeaderProps = HTMLAttributes<HTMLDivElement>;

export type CardTitleProps = HTMLAttributes<HTMLHeadingElement>;

export type CardDescriptionProps = HTMLAttributes<HTMLParagraphElement>;

export type CardContentProps = HTMLAttributes<HTMLDivElement>;

export type CardFooterProps = HTMLAttributes<HTMLDivElement>;

export interface CollapsibleCardProps extends CardProps {
  title: string;
  icon?: ReactNode;
  defaultExpanded?: boolean;
}
