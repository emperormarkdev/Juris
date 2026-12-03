"use client";

import {
  BriefcaseBusiness,
  CalendarDays,
  FileText,
  LayoutDashboard,
  LibraryBig,
} from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";

import { cn } from "@/lib/utils/cn";

const MOBILE_TABS = [
  { href: "/dashboard", label: "Home", icon: LayoutDashboard },
  { href: "/matters", label: "Matters", icon: BriefcaseBusiness },
  { href: "/research", label: "Research", icon: LibraryBig },
  { href: "/drafts", label: "Drafts", icon: FileText },
  { href: "/deadlines", label: "Dates", icon: CalendarDays },
] as const;

export function MobileBottomNav() {
  const pathname = usePathname();

  return (
    <nav
      aria-label="Mobile navigation"
      className="border-border bg-background/95 fixed inset-x-0 bottom-0 z-30 border-t backdrop-blur-sm lg:hidden"
    >
      <div className="mx-auto grid max-w-lg grid-cols-5">
        {MOBILE_TABS.map((item) => {
          const active =
            pathname === item.href ||
            (item.href !== "/dashboard" && pathname.startsWith(`${item.href}/`));
          const Icon = item.icon;

          return (
            <Link
              key={item.href}
              href={item.href}
              aria-current={active ? "page" : undefined}
              className={cn(
                "flex flex-col items-center justify-center gap-1 py-2.5 text-[0.6875rem] transition-colors",
                active ? "text-foreground font-medium" : "text-muted-foreground",
              )}
            >
              <Icon aria-hidden="true" className="size-4.5" strokeWidth={active ? 2 : 1.6} />
              <span>{item.label}</span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
