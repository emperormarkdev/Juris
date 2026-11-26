"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

import { cn } from "@/lib/utils/cn";

const TABS = [
  { href: "/settings", label: "Profile" },
  { href: "/settings/firm", label: "Firm" },
  { href: "/settings/members", label: "Members" },
  { href: "/settings/usage", label: "Usage" },
] as const;

export function SettingsNav() {
  const pathname = usePathname();

  return (
    <nav
      aria-label="Settings sections"
      className="border-border -mx-1 flex gap-1 overflow-x-auto border-b"
    >
      {TABS.map((tab) => {
        const active = pathname === tab.href;
        return (
          <Link
            key={tab.href}
            href={tab.href}
            aria-current={active ? "page" : undefined}
            className={cn(
              "relative shrink-0 px-3 py-2.5 text-sm transition-colors",
              active
                ? "text-foreground after:bg-foreground font-medium after:absolute after:inset-x-2 after:-bottom-px after:h-0.5"
                : "text-muted-foreground hover:text-foreground font-normal",
            )}
          >
            {tab.label}
          </Link>
        );
      })}
    </nav>
  );
}
