import { AlertCircle, CheckCircle2 } from "lucide-react";

import { cn } from "@/lib/utils/cn";

interface FormMessageProps {
  error?: string | null;
  message?: string | null;
  className?: string;
}

export function FormMessage({ error, message, className }: FormMessageProps) {
  if (!error && !message) return null;

  const isError = Boolean(error);
  const content = error ?? message;

  return (
    <div
      role={isError ? "alert" : "status"}
      className={cn(
        "flex items-start gap-2.5 rounded-md border px-3.5 py-3 text-sm leading-relaxed",
        isError
          ? "border-notfound-border bg-notfound-soft text-notfound"
          : "border-verified-border bg-verified-soft text-verified",
        className,
      )}
    >
      {isError ? (
        <AlertCircle aria-hidden="true" className="mt-0.5 size-4 shrink-0" />
      ) : (
        <CheckCircle2 aria-hidden="true" className="mt-0.5 size-4 shrink-0" />
      )}
      <p>{content}</p>
    </div>
  );
}
