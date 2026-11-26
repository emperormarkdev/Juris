import { cva, type VariantProps } from "class-variance-authority";
import type * as React from "react";

import { cn } from "@/lib/utils/cn";

const badgeVariants = cva(
  "inline-flex items-center gap-1.5 rounded-sm border px-2 py-0.5 text-[0.6875rem] font-medium tracking-[0.02em]",
  {
    variants: {
      variant: {
        default: "border-border bg-secondary/70 text-secondary-foreground",
        outline: "border-border bg-transparent text-muted-foreground",
        verified: "border-verified-border bg-verified-soft text-verified",
        unverified: "border-unverified-border bg-unverified-soft text-unverified",
        notfound: "border-notfound-border bg-notfound-soft text-notfound",
        accent: "border-accent/25 bg-accent/10 text-accent",
      },
    },
    defaultVariants: {
      variant: "default",
    },
  },
);

function Badge({
  className,
  variant,
  ...props
}: React.ComponentProps<"span"> & VariantProps<typeof badgeVariants>) {
  return (
    <span data-slot="badge" className={cn(badgeVariants({ variant }), className)} {...props} />
  );
}

export { Badge, badgeVariants };
