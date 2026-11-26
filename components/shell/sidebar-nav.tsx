"use client";

import {
  BriefcaseBusiness,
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
  { href: "/settings", label: "Settings", icon: Settings },
] as const;

interface SidebarNavProps {
  onNavigate?: () => void;
}

export function SidebarNav({ onNavigate }: SidebarNavProps) {
  const pathname = usePathname();

  return (
    <nav aria-label="Primary" className="space-y-1 px-3">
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
              "group relative flex items-center gap-3 rounded-md px-3 py-2.5",
              "text-[0.875rem] font-medium tracking-[-0.005em] transition-colors duration-150",
              active
                ? "bg-sidebar-active text-sidebar-foreground"
                : "text-sidebar-muted hover:bg-sidebar-active/60 hover:text-sidebar-foreground",
            )}
          >
            {active ? (
              <span
                aria-hidden="true"
                className="bg-accent absolute inset-y-2 left-0 w-px rounded-full"
              />
            ) : null}
            <Icon
              aria-hidden="true"
              className={cn(
                "size-[1.05rem] shrink-0 transition-colors",
                active
                  ? "text-accent"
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
