import type * as DialogPrimitive from "@radix-ui/react-dialog";
import type { ComponentPropsWithoutRef } from "react";

export type DialogSize = "sm" | "md" | "lg" | "xl";

export type DialogProps = ComponentPropsWithoutRef<typeof DialogPrimitive.Root>;

export type DialogTriggerProps = ComponentPropsWithoutRef<
  typeof DialogPrimitive.Trigger
>;

export type DialogCloseProps = ComponentPropsWithoutRef<
  typeof DialogPrimitive.Close
>;

export interface DialogContentProps extends ComponentPropsWithoutRef<
  typeof DialogPrimitive.Content
> {
  size?: DialogSize;
  showCloseButton?: boolean;
  closeOnEscape?: boolean;
  closeOnOutsideClick?: boolean;
}

export type DialogHeaderProps = ComponentPropsWithoutRef<"div">;

export type DialogBodyProps = ComponentPropsWithoutRef<"div">;

export type DialogFooterProps = ComponentPropsWithoutRef<"div">;

export type DialogTitleProps = ComponentPropsWithoutRef<
  typeof DialogPrimitive.Title
>;

export type DialogDescriptionProps = ComponentPropsWithoutRef<
  typeof DialogPrimitive.Description
>;
