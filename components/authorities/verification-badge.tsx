import { AlertTriangle, Check, X } from "lucide-react";

import { cn } from "@/lib/utils/cn";
import type { VerificationStatus } from "@/lib/legal-data/types";

const STATUS_CONFIG: Record<
  VerificationStatus,
  {
    label: string;
    description: string;
    icon: typeof Check;
    className: string;
  }
> = {
  verified: {
    label: "Verified",
    description: "Matched to a record in this jurisdiction pack",
    icon: Check,
    className: "border-verified-border bg-verified-soft text-verified",
  },
  unverified: {
    label: "Unverified",
    description: "Suggested but not matched to a record",
    icon: AlertTriangle,
    className: "border-unverified-border bg-unverified-soft text-unverified",
  },
  not_found: {
    label: "Not found",
    description: "Could not be matched to a record",
    icon: X,
    className: "border-notfound-border bg-notfound-soft text-notfound",
  },
};

interface VerificationBadgeProps {
  status: VerificationStatus;
  className?: string;
  showIcon?: boolean;
}

export function VerificationBadge({
  status,
  className,
  showIcon = true,
}: VerificationBadgeProps) {
  const config = STATUS_CONFIG[status];
  const Icon = config.icon;

  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-sm border px-2 py-0.5",
        "text-[0.6875rem] font-medium tracking-[0.02em]",
        config.className,
        className,
      )}
      title={config.description}
    >
      {showIcon ? <Icon aria-hidden="true" className="size-3" strokeWidth={2.4} /> : null}
      {config.label}
    </span>
  );
}

export function verificationDescription(status: VerificationStatus): string {
  return STATUS_CONFIG[status].description;
}
