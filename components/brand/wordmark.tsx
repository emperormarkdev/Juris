import Link from "next/link";

import { cn } from "@/lib/utils/cn";

interface WordmarkProps {
  href?: string;
  className?: string;
  tone?: "ink" | "paper";
  showRule?: boolean;
}

export function Wordmark({
  href = "/",
  className,
  tone = "ink",
  showRule = true,
}: WordmarkProps) {
  return (
    <Link
      href={href}
      className={cn(
        "group inline-flex items-baseline gap-2.5 rounded-sm",
        tone === "paper" ? "text-sidebar-foreground" : "text-foreground",
        className,
      )}
      aria-label="Juris home"
    >
      <span className="font-serif text-[1.65rem] leading-none font-medium tracking-[-0.025em]">
        Juris
      </span>
      {showRule ? (
        <span
          aria-hidden="true"
          className={cn(
            "mb-[0.2rem] h-px w-5 transition-[width] duration-300 group-hover:w-7",
            tone === "paper" ? "bg-sidebar-foreground/35" : "bg-foreground/35",
          )}
        />
      ) : null}
    </Link>
  );
}
