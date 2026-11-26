import { Landmark } from "lucide-react";

import { cn } from "@/lib/utils/cn";

interface CourtLevelLabelProps {
  courtName: string;
  bindingLabel?: string | null;
  className?: string;
  compact?: boolean;
}

export function CourtLevelLabel({
  courtName,
  bindingLabel,
  className,
  compact = false,
}: CourtLevelLabelProps) {
  return (
    <span className={cn("inline-flex min-w-0 items-center gap-1.5 text-xs", className)}>
      <Landmark aria-hidden="true" className="text-muted-foreground size-3.5 shrink-0" />
      <span className="text-foreground/80 truncate font-medium">{courtName}</span>
      {bindingLabel && !compact ? (
        <>
          <span aria-hidden="true" className="text-muted-foreground/50">
            ·
          </span>
          <span className="text-muted-foreground truncate">{bindingLabel}</span>
        </>
      ) : null}
    </span>
  );
}
