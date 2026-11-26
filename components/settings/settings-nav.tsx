"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

import { cn } from "@/lib/utils/cn";

const TABS = [
  { href: "/settings", label: "Profile" },
  { href: "/settings/firm", label: "Firm" },
  { href: "/settings/members", label: "Members" },
] as const;

export function SettingsNav() {
  const pathname = usePathname();

  return (
    <nav
      aria-label="Settings sections"
      className="border-border/80 -mx-1 flex gap-1 overflow-x-auto border-b pb-0"
    >
      {TABS.map((tab) => {
        const active = pathname === tab.href;
        return (
          <Link
            key={tab.href}
            href={tab.href}
            aria-current={active ? "page" : undefined}
            className={cn(
              "relative shrink-0 rounded-t-sm px-3 py-2.5 text-sm font-medium transition-colors",
              active
                ? "text-foreground after:bg-accent after:absolute after:inset-x-2 after:-bottom-px after:h-0.5"
                : "text-muted-foreground hover:text-foreground",
            )}
          >
            {tab.label}
          </Link>
        );
      })}
    </nav>
  );
}
