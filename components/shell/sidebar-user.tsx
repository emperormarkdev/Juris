"use client";

import { LogOut } from "lucide-react";
import Link from "next/link";

import { signOutAction } from "@/app/(auth)/actions";
import { Button } from "@/components/ui/button";
import type { UserRole } from "@/lib/db/types";
import { initials } from "@/lib/utils/text";

const ROLE_LABELS: Record<UserRole, string> = {
  owner: "Owner",
  lawyer: "Lawyer",
  pupil: "Pupil / Assistant",
};

interface SidebarUserProps {
  name: string;
  email: string;
  role: UserRole;
}

export function SidebarUser({ name, email, role }: SidebarUserProps) {
  return (
    <div className="border-sidebar-border border-t px-3 py-3">
      <div className="flex items-center gap-1.5">
        <Link
          href="/settings"
          className="hover:bg-sidebar-active/60 flex min-w-0 flex-1 items-center gap-2.5 rounded-md px-2 py-1.5 transition-colors"
        >
          <span className="border-sidebar-border bg-sidebar-active text-sidebar-foreground flex size-8 shrink-0 items-center justify-center rounded-full border text-xs font-medium">
            {initials(name || email)}
          </span>
          <div className="min-w-0 flex-1">
            <p className="text-sidebar-foreground truncate text-[0.8125rem] font-medium">
              {name || "Unnamed member"}
            </p>
            <p className="text-sidebar-muted truncate text-[0.6875rem]">{ROLE_LABELS[role]}</p>
          </div>
        </Link>
        <form action={signOutAction}>
          <Button
            type="submit"
            variant="ghost"
            size="icon-sm"
            className="text-sidebar-muted hover:bg-sidebar-active hover:text-sidebar-foreground"
            aria-label="Sign out"
            title="Sign out"
          >
            <LogOut aria-hidden="true" className="size-4" />
          </Button>
        </form>
      </div>
    </div>
  );
}
