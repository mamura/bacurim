"use client";

import * as DialogPrimitive from "@radix-ui/react-dialog";
import { cn } from "@shared/lib/cn";
import { Button } from "@shared/ui/button";
import { X } from "lucide-react";
import { type ElementRef, forwardRef } from "react";

import {
  bodyClasses,
  closeButtonClasses,
  contentClasses,
  descriptionClasses,
  footerClasses,
  headerClasses,
  overlayClasses,
  sizeClasses,
  titleClasses,
} from "./dialog.styles";
import type {
  DialogBodyProps,
  DialogContentProps,
  DialogDescriptionProps,
  DialogFooterProps,
  DialogHeaderProps,
  DialogTitleProps,
} from "./dialog.types";

/* Root */

export const Dialog = DialogPrimitive.Root;

/* Trigger */

export const DialogTrigger = DialogPrimitive.Trigger;

/* Close */

export const DialogClose = DialogPrimitive.Close;

/* Content */

export const DialogContent = forwardRef<
  ElementRef<typeof DialogPrimitive.Content>,
  DialogContentProps
>(function DialogContent(
  {
    size = "md",
    showCloseButton = true,
    closeOnEscape = true,
    closeOnOutsideClick = true,
    className,
    children,
    onEscapeKeyDown,
    onInteractOutside,
    ...props
  },
  ref,
) {
  return (
    <DialogPrimitive.Portal>
      <DialogPrimitive.Overlay className={overlayClasses} />

      <DialogPrimitive.Content
        {...props}
        ref={ref}
        className={cn(contentClasses, sizeClasses[size], className)}
        onEscapeKeyDown={(event) => {
          if (!closeOnEscape) {
            event.preventDefault();
          }

          onEscapeKeyDown?.(event);
        }}
        onInteractOutside={(event) => {
          if (!closeOnOutsideClick) {
            event.preventDefault();
          }

          onInteractOutside?.(event);
        }}
      >
        {children}

        {showCloseButton && (
          <DialogPrimitive.Close asChild>
            <Button
              type="button"
              variant="ghost"
              color="neutral"
              size="sm"
              iconOnly
              aria-label="Fechar diálogo"
              title="Fechar"
              className={closeButtonClasses}
            >
              <X size={18} aria-hidden="true" />
            </Button>
          </DialogPrimitive.Close>
        )}
      </DialogPrimitive.Content>
    </DialogPrimitive.Portal>
  );
});

/* Header */

export const DialogHeader = forwardRef<HTMLDivElement, DialogHeaderProps>(
  function DialogHeader({ className, ...props }, ref) {
    return (
      <div
        {...props}
        ref={ref}
        className={cn(headerClasses, "pr-14", className)}
      />
    );
  },
);

/* Title */

export const DialogTitle = forwardRef<
  ElementRef<typeof DialogPrimitive.Title>,
  DialogTitleProps
>(function DialogTitle({ className, ...props }, ref) {
  return (
    <DialogPrimitive.Title
      {...props}
      ref={ref}
      className={cn(titleClasses, className)}
    />
  );
});

/* Description */

export const DialogDescription = forwardRef<
  ElementRef<typeof DialogPrimitive.Description>,
  DialogDescriptionProps
>(function DialogDescription({ className, ...props }, ref) {
  return (
    <DialogPrimitive.Description
      {...props}
      ref={ref}
      className={cn(descriptionClasses, className)}
    />
  );
});

/* Body */

export const DialogBody = forwardRef<HTMLDivElement, DialogBodyProps>(
  function DialogBody({ className, ...props }, ref) {
    return <div {...props} ref={ref} className={cn(bodyClasses, className)} />;
  },
);

/* Footer */

export const DialogFooter = forwardRef<HTMLDivElement, DialogFooterProps>(
  function DialogFooter({ className, ...props }, ref) {
    return (
      <div {...props} ref={ref} className={cn(footerClasses, className)} />
    );
  },
);
