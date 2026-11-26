import type * as React from "react";

import { cn } from "@/lib/utils/cn";

function Textarea({ className, ...props }: React.ComponentProps<"textarea">) {
  return (
    <textarea
      data-slot="textarea"
      className={cn(
        "border-input bg-background flex min-h-24 w-full rounded-md border px-3 py-2.5 text-sm",
        "text-foreground placeholder:text-muted-foreground/75",
        "transition-colors duration-150",
        "focus-visible:border-foreground focus-visible:ring-ring/20 focus-visible:ring-2 focus-visible:outline-none",
        "disabled:cursor-not-allowed disabled:opacity-50",
        "aria-invalid:border-destructive aria-invalid:ring-destructive/20",
        className,
      )}
      {...props}
    />
  );
}

export { Textarea };
