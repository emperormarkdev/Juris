"use client";

import {
  BriefcaseBusiness,
  CalendarDays,
  FileText,
  LayoutDashboard,
  LibraryBig,
  Settings,
} from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";

import { cn } from "@/lib/utils/cn";

const NAV_ITEMS = [
  { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { href: "/matters", label: "Matters", icon: BriefcaseBusiness },
  { href: "/research", label: "Research", icon: LibraryBig },
  { href: "/drafts", label: "Drafts", icon: FileText },
  { href: "/deadlines", label: "Deadlines", icon: CalendarDays },
  { href: "/settings", label: "Settings", icon: Settings },
] as const;

interface SidebarNavProps {
  onNavigate?: () => void;
}

export function SidebarNav({ onNavigate }: SidebarNavProps) {
  const pathname = usePathname();

  return (
    <nav aria-label="Primary" className="space-y-0.5 px-2.5">
      {NAV_ITEMS.map((item) => {
        const active =
          pathname === item.href ||
          (item.href !== "/dashboard" && pathname.startsWith(`${item.href}/`));
        const Icon = item.icon;

        return (
          <Link
            key={item.href}
            href={item.href}
            onClick={onNavigate}
            aria-current={active ? "page" : undefined}
            className={cn(
              "group flex items-center gap-2.5 rounded-md px-2.5 py-2",
              "text-sm transition-colors duration-150",
              active
                ? "bg-sidebar-active text-sidebar-foreground font-medium"
                : "text-sidebar-muted hover:bg-sidebar-active/60 hover:text-sidebar-foreground font-normal",
            )}
          >
            <Icon
              aria-hidden="true"
              className={cn(
                "size-4 shrink-0 transition-colors",
                active
                  ? "text-sidebar-foreground"
                  : "text-sidebar-muted group-hover:text-sidebar-foreground",
              )}
              strokeWidth={1.7}
            />
            {item.label}
          </Link>
        );
      })}
    </nav>
  );
}
