"use client";

import * as SheetPrimitive from "@radix-ui/react-dialog";
import { X } from "lucide-react";
import type * as React from "react";

import { cn } from "@/lib/utils/cn";

const Sheet = SheetPrimitive.Root;
const SheetTrigger = SheetPrimitive.Trigger;
const SheetClose = SheetPrimitive.Close;

function SheetContent({
  className,
  children,
  side = "left",
  ...props
}: React.ComponentProps<typeof SheetPrimitive.Content> & {
  side?: "left" | "right";
}) {
  return (
    <SheetPrimitive.Portal>
      <SheetPrimitive.Overlay
        className={cn(
          "fixed inset-0 z-50 bg-black/45 backdrop-blur-[1px]",
          "data-[state=open]:animate-in data-[state=closed]:animate-out",
          "data-[state=open]:fade-in-0 data-[state=closed]:fade-out-0",
        )}
      />
      <SheetPrimitive.Content
        className={cn(
          "bg-sidebar fixed inset-y-0 z-50 flex w-[min(18rem,85vw)] flex-col shadow-xl",
          "data-[state=open]:animate-in data-[state=closed]:animate-out transition ease-in-out",
          "data-[state=closed]:duration-200 data-[state=open]:duration-300",
          side === "left"
            ? "data-[state=closed]:slide-out-to-left data-[state=open]:slide-in-from-left left-0"
            : "data-[state=closed]:slide-out-to-right data-[state=open]:slide-in-from-right right-0",
          className,
        )}
        {...props}
      >
        {children}
        <SheetPrimitive.Close
          className="text-sidebar-muted hover:bg-sidebar-active hover:text-sidebar-foreground focus-visible:outline-sidebar-foreground absolute top-4 right-3 rounded-sm p-1.5 transition-colors"
          aria-label="Close menu"
        >
          <X className="size-4" />
        </SheetPrimitive.Close>
      </SheetPrimitive.Content>
    </SheetPrimitive.Portal>
  );
}

function SheetTitle({
  className,
  ...props
}: React.ComponentProps<typeof SheetPrimitive.Title>) {
  return (
    <SheetPrimitive.Title
      className={cn("text-sidebar-foreground text-base font-semibold", className)}
      {...props}
    />
  );
}

function SheetDescription({
  className,
  ...props
}: React.ComponentProps<typeof SheetPrimitive.Description>) {
  return (
    <SheetPrimitive.Description
      className={cn("text-sidebar-muted text-sm", className)}
      {...props}
    />
  );
}

export { Sheet, SheetTrigger, SheetClose, SheetContent, SheetTitle, SheetDescription };
