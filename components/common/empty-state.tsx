import type { LucideIcon } from "lucide-react";
import type { ReactNode } from "react";

import { cn } from "@/lib/utils/cn";

interface EmptyStateProps {
  icon: LucideIcon;
  title: string;
  description: string;
  action?: ReactNode;
  footnote?: string;
  className?: string;
}

export function EmptyState({
  icon: Icon,
  title,
  description,
  action,
  footnote,
  className,
}: EmptyStateProps) {
  return (
    <div
      className={cn(
        "border-border/90 flex flex-col items-center rounded-lg border border-dashed",
        "bg-card/45 px-6 py-16 text-center sm:px-12 sm:py-20",
        className,
      )}
    >
      <div className="border-border bg-card text-muted-foreground mb-5 flex size-11 items-center justify-center rounded-md border">
        <Icon aria-hidden="true" className="size-5" strokeWidth={1.6} />
      </div>
      <h2 className="font-serif text-[1.375rem] font-medium tracking-[-0.015em]">{title}</h2>
      <p className="text-muted-foreground mt-2 max-w-md text-sm leading-relaxed text-pretty">
        {description}
      </p>
      {action ? <div className="mt-6">{action}</div> : null}
      {footnote ? (
        <p className="text-muted-foreground/75 mt-5 text-[0.6875rem] tracking-[0.12em] uppercase">
          {footnote}
        </p>
      ) : null}
    </div>
  );
}
