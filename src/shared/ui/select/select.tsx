"use client";

import * as SelectPrimitive from "@radix-ui/react-select";
import { cn } from "@shared/lib/cn";
import { Check, ChevronDown, ChevronUp } from "lucide-react";
import { type ElementRef, forwardRef } from "react";

import {
  contentClasses,
  itemClasses,
  itemIndicatorClasses,
  labelClasses,
  popperContentClasses,
  radiusClasses,
  scrollButtonClasses,
  separatorClasses,
  sizeClasses,
  triggerClasses,
  triggerIconClasses,
  valueClasses,
  viewportClasses,
} from "./select.styles";
import type {
  SelectContentProps,
  SelectItemProps,
  SelectLabelProps,
  SelectScrollButtonProps,
  SelectSeparatorProps,
  SelectTriggerProps,
} from "./select.types";

/* Root */

export const Select = SelectPrimitive.Root;

/* Trigger */

export const SelectTrigger = forwardRef<
  ElementRef<typeof SelectPrimitive.Trigger>,
  SelectTriggerProps
>(function SelectTrigger(
  {
    size = "md",
    radius = "sm",
    invalid = false,
    className,
    children,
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

  return (
    <SelectPrimitive.Trigger
      {...props}
      ref={ref}
      aria-invalid={invalid ? true : ariaInvalid}
      data-invalid={isInvalid ? "true" : undefined}
      className={cn(
        "group",
        triggerClasses,
        sizeClasses[size],
        radiusClasses[radius],
        className,
      )}
    >
      <span className={valueClasses}>{children}</span>

      <SelectPrimitive.Icon asChild>
        <ChevronDown aria-hidden="true" className={triggerIconClasses} />
      </SelectPrimitive.Icon>
    </SelectPrimitive.Trigger>
  );
});

/* Value */

export const SelectValue = SelectPrimitive.Value;

/* Content */

export const SelectContent = forwardRef<
  ElementRef<typeof SelectPrimitive.Content>,
  SelectContentProps
>(function SelectContent(
  { className, children, position = "popper", sideOffset = 4, ...props },
  ref,
) {
  return (
    <SelectPrimitive.Portal>
      <SelectPrimitive.Content
        {...props}
        ref={ref}
        position={position}
        sideOffset={sideOffset}
        className={cn(
          contentClasses,
          position === "popper" && popperContentClasses,
          className,
        )}
      >
        <SelectScrollUpButton />

        <SelectPrimitive.Viewport className={viewportClasses}>
          {children}
        </SelectPrimitive.Viewport>

        <SelectScrollDownButton />
      </SelectPrimitive.Content>
    </SelectPrimitive.Portal>
  );
});

/* Item */

export const SelectItem = forwardRef<
  ElementRef<typeof SelectPrimitive.Item>,
  SelectItemProps
>(function SelectItem({ className, children, ...props }, ref) {
  return (
    <SelectPrimitive.Item
      {...props}
      ref={ref}
      className={cn(itemClasses, className)}
    >
      <SelectPrimitive.ItemText>{children}</SelectPrimitive.ItemText>

      <span className={itemIndicatorClasses}>
        <SelectPrimitive.ItemIndicator>
          <Check size={16} aria-hidden="true" className="text-primary" />
        </SelectPrimitive.ItemIndicator>
      </span>
    </SelectPrimitive.Item>
  );
});

/* Group */

export const SelectGroup = SelectPrimitive.Group;

/* Label */

export const SelectLabel = forwardRef<
  ElementRef<typeof SelectPrimitive.Label>,
  SelectLabelProps
>(function SelectLabel({ className, ...props }, ref) {
  return (
    <SelectPrimitive.Label
      {...props}
      ref={ref}
      className={cn(labelClasses, className)}
    />
  );
});

/* Separator */

export const SelectSeparator = forwardRef<
  ElementRef<typeof SelectPrimitive.Separator>,
  SelectSeparatorProps
>(function SelectSeparator({ className, ...props }, ref) {
  return (
    <SelectPrimitive.Separator
      {...props}
      ref={ref}
      className={cn(separatorClasses, className)}
    />
  );
});

/* Scroll Up Button */

export const SelectScrollUpButton = forwardRef<
  ElementRef<typeof SelectPrimitive.ScrollUpButton>,
  SelectScrollButtonProps
>(function SelectScrollUpButton({ className, ...props }, ref) {
  return (
    <SelectPrimitive.ScrollUpButton
      {...props}
      ref={ref}
      className={cn(scrollButtonClasses, className)}
    >
      <ChevronUp size={16} aria-hidden="true" />
    </SelectPrimitive.ScrollUpButton>
  );
});

/* Scroll Down Button */

export const SelectScrollDownButton = forwardRef<
  ElementRef<typeof SelectPrimitive.ScrollDownButton>,
  SelectScrollButtonProps
>(function SelectScrollDownButton({ className, ...props }, ref) {
  return (
    <SelectPrimitive.ScrollDownButton
      {...props}
      ref={ref}
      className={cn(scrollButtonClasses, className)}
    >
      <ChevronDown size={16} aria-hidden="true" />
    </SelectPrimitive.ScrollDownButton>
  );
});
