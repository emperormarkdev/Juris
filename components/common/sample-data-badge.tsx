import { FlaskConical } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils/cn";

export function SampleDataBadge({ className }: { className?: string }) {
  return (
    <Badge variant="outline" className={cn("gap-1.5 normal-case", className)}>
      <FlaskConical aria-hidden="true" className="size-3" />
      Sample data
    </Badge>
  );
}
