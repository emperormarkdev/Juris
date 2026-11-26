import { ChevronDown } from "lucide-react";
import type * as React from "react";

import { cn } from "@/lib/utils/cn";

function Select({ className, children, ...props }: React.ComponentProps<"select">) {
  return (
    <div className="relative">
      <select
        data-slot="select"
        className={cn(
          "border-input bg-card h-10 w-full appearance-none rounded-md border pr-9 pl-3",
          "text-foreground text-sm transition-[border-color,box-shadow] duration-150",
          "focus-visible:border-ring focus-visible:ring-ring/25 focus-visible:ring-2 focus-visible:outline-none",
          "disabled:cursor-not-allowed disabled:opacity-50",
          className,
        )}
        {...props}
      >
        {children}
      </select>
      <ChevronDown
        aria-hidden="true"
        className="text-muted-foreground pointer-events-none absolute top-1/2 right-3 size-3.5 -translate-y-1/2"
      />
    </div>
  );
}

export { Select };
