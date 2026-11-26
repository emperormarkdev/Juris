import Link from "next/link";

import { cn } from "@/lib/utils/cn";

interface WordmarkProps {
  href?: string;
  className?: string;
  tone?: "ink" | "paper";
}

export function JurisMark({ className }: { className?: string }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 32 32"
      fill="none"
      className={cn("size-6 shrink-0", className)}
    >
      <rect width="32" height="32" rx="7" className="fill-foreground" />
      <rect x="8" y="8" width="5.5" height="5.5" rx="1" className="fill-background" />
      <path
        d="M17.5 8H24V19.2C24 22.4 21.5 24.5 17.8 24.5H9.5V19.5H16.8C18.1 19.5 18.8 18.8 18.8 17.4V12.5L17.5 8Z"
        className="fill-background"
      />
    </svg>
  );
}

export function Wordmark({ href = "/", className, tone = "ink" }: WordmarkProps) {
  return (
    <Link
      href={href}
      className={cn(
        "inline-flex items-center gap-2 rounded-sm text-[1.0625rem] leading-none font-semibold tracking-[-0.03em]",
        tone === "paper" ? "text-sidebar-foreground" : "text-foreground",
        className,
      )}
      aria-label="Juris home"
    >
      <JurisMark className="size-5.5" />
      <span>Juris</span>
    </Link>
  );
}
