"use client";

import { Menu } from "lucide-react";
import { useState } from "react";

import { Wordmark } from "@/components/brand/wordmark";
import { SidebarNav } from "@/components/shell/sidebar-nav";
import { SidebarUser } from "@/components/shell/sidebar-user";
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

        <div className="flex items-center px-4 pt-5 pb-4">
          <Wordmark href="/dashboard" tone="paper" />
        </div>

        <div className="border-sidebar-border mx-4 mb-4 border-b pb-3.5">
          <p className="text-sidebar-foreground truncate text-[0.8125rem] font-medium">
            {firmName}
          </p>
          <p className="text-sidebar-muted mt-0.5 truncate text-xs">
            {jurisdictionName} · v{packVersion}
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
