import type { LucideIcon } from "lucide-react";
import type { ReactNode } from "react";

import { cn } from "@/lib/utils/cn";

interface EmptyStateProps {
  icon?: LucideIcon;
  title: string;
  description: string;
  action?: ReactNode;
  footnote?: string;
  className?: string;
}

export function EmptyState({ title, description, action, className }: EmptyStateProps) {
  return (
    <div
      className={cn("border-border bg-card rounded-md border px-6 py-10 sm:px-7 sm:py-12", className)}
    >
      <div className="max-w-md">
        <h2 className="text-base font-semibold tracking-[-0.015em]">{title}</h2>
        <p className="text-muted-foreground mt-1.5 text-sm leading-relaxed text-pretty">
          {description}
        </p>
        {action ? <div className="mt-4">{action}</div> : null}
      </div>
    </div>
  );
}
