"use client";

import { Menu } from "lucide-react";
import { useState } from "react";

import { Wordmark } from "@/components/brand/wordmark";
import { SidebarNav } from "@/components/shell/sidebar-nav";
import { SidebarUser } from "@/components/shell/sidebar-user";
import { ThemeToggle } from "@/components/shell/theme-toggle";
import { Button } from "@/components/ui/button";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import type { UserRole } from "@/lib/db/types";

interface MobileNavProps {
  firmName: string;
  jurisdictionName: string;
  packVersion: string;
  name: string;
  email: string;
  role: UserRole;
}

export function MobileNav({
  firmName,
  jurisdictionName,
  packVersion,
  name,
  email,
  role,
}: MobileNavProps) {
  const [open, setOpen] = useState(false);

  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetTrigger asChild>
        <Button
          variant="ghost"
          size="icon"
          className="text-muted-foreground lg:hidden"
          aria-label="Open navigation menu"
        >
          <Menu aria-hidden="true" className="size-5" />
        </Button>
      </SheetTrigger>
      <SheetContent>
        <SheetTitle className="sr-only">Navigation</SheetTitle>
        <SheetDescription className="sr-only">
          Move between areas of your Juris workspace.
        </SheetDescription>

        <div className="flex items-center justify-between px-5 pt-6 pb-6">
          <Wordmark href="/dashboard" tone="paper" />
          <ThemeToggle tone="sidebar" />
        </div>

        <div className="border-sidebar-border/80 bg-sidebar-active/40 mx-4 mb-5 rounded-md border px-3 py-2.5">
          <p className="text-sidebar-muted text-[0.625rem] font-medium tracking-[0.14em] uppercase">
            Workspace
          </p>
          <p className="text-sidebar-foreground mt-1 truncate text-[0.8125rem] font-medium">
            {firmName}
          </p>
          <p className="text-sidebar-muted mt-0.5 text-[0.6875rem]">
            {jurisdictionName} · Pack {packVersion}
          </p>
        </div>

        <SidebarNav onNavigate={() => setOpen(false)} />

        <div className="mt-auto">
          <SidebarUser name={name} email={email} role={role} />
        </div>
      </SheetContent>
    </Sheet>
  );
}
