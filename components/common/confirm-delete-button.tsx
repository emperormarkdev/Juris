"use client";

import { Loader2, Trash2 } from "lucide-react";
import { useEffect, useState } from "react";
import { useFormStatus } from "react-dom";

import { Button } from "@/components/ui/button";

interface ConfirmDeleteButtonProps {
  label?: string;
  confirmLabel?: string;
  ariaLabel?: string;
  compact?: boolean;
}

export function ConfirmDeleteButton({
  label = "Delete",
  confirmLabel = "Confirm",
  ariaLabel = "Delete item",
  compact = false,
}: ConfirmDeleteButtonProps) {
  const [armed, setArmed] = useState(false);
  const { pending } = useFormStatus();

  useEffect(() => {
    if (!armed) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setArmed(false);
    };
    const timer = window.setTimeout(() => setArmed(false), 5000);
    window.addEventListener("keydown", onKeyDown);
    return () => {
      window.clearTimeout(timer);
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [armed]);

  if (armed) {
    return (
      <span className="inline-flex items-center gap-1">
        <Button type="submit" variant="destructive" size="sm" disabled={pending}>
          {pending ? <Loader2 aria-hidden="true" className="size-3.5 animate-spin" /> : null}
          {pending ? "Deleting…" : confirmLabel}
        </Button>
        <Button
          type="button"
          variant="ghost"
          size="sm"
          disabled={pending}
          onClick={() => setArmed(false)}
        >
          Cancel
        </Button>
      </span>
    );
  }

  return (
    <Button
      type="button"
      variant="ghost"
      size={compact ? "icon-sm" : "sm"}
      aria-label={ariaLabel}
      title={ariaLabel}
      onClick={() => setArmed(true)}
    >
      <Trash2 aria-hidden="true" className="size-3.5" />
      {compact ? null : label}
    </Button>
  );
}
