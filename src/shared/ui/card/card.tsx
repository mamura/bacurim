import { cn } from "@shared/lib/cn";
import { forwardRef } from "react";

import {
  baseClasses,
  contentClasses,
  descriptionClasses,
  footerClasses,
  headerClasses,
  titleClasses,
  variantClasses,
} from "./card.styles";
import type {
  CardContentProps,
  CardDescriptionProps,
  CardFooterProps,
  CardHeaderProps,
  CardProps,
  CardTitleProps,
} from "./card.types";

/* Card */

export const Card = forwardRef<HTMLDivElement, CardProps>(function Card(
  { variant = "outlined", className, children, ...props },
  ref,
) {
  return (
    <div
      {...props}
      ref={ref}
      className={cn(baseClasses, variantClasses[variant], className)}
    >
      {children}
    </div>
  );
});

/* CardHeader */

export const CardHeader = forwardRef<HTMLDivElement, CardHeaderProps>(
  function CardHeader({ className, children, ...props }, ref) {
    return (
      <div {...props} ref={ref} className={cn(headerClasses, className)}>
        {children}
      </div>
    );
  },
);

/* CardTitle */

export const CardTitle = forwardRef<HTMLHeadingElement, CardTitleProps>(
  function CardTitle({ className, children, ...props }, ref) {
    return (
      <h3 {...props} ref={ref} className={cn(titleClasses, className)}>
        {children}
      </h3>
    );
  },
);

/* CardDescription */

export const CardDescription = forwardRef<
  HTMLParagraphElement,
  CardDescriptionProps
>(function CardDescription({ className, children, ...props }, ref) {
  return (
    <p {...props} ref={ref} className={cn(descriptionClasses, className)}>
      {children}
    </p>
  );
});

/* CardContent */

export const CardContent = forwardRef<HTMLDivElement, CardContentProps>(
  function CardContent({ className, children, ...props }, ref) {
    return (
      <div {...props} ref={ref} className={cn(contentClasses, className)}>
        {children}
      </div>
    );
  },
);

/* CardFooter */

export const CardFooter = forwardRef<HTMLDivElement, CardFooterProps>(
  function CardFooter({ className, children, ...props }, ref) {
    return (
      <div {...props} ref={ref} className={cn(footerClasses, className)}>
        {children}
      </div>
    );
  },
);
