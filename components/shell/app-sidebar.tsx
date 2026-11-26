import { Wordmark } from "@/components/brand/wordmark";
import { SidebarNav } from "@/components/shell/sidebar-nav";
import { SidebarUser } from "@/components/shell/sidebar-user";
import { ThemeToggle } from "@/components/shell/theme-toggle";
import type { UserRole } from "@/lib/db/types";

interface AppSidebarProps {
  firmName: string;
  jurisdictionName: string;
  packVersion: string;
  name: string;
  email: string;
  role: UserRole;
}

export function AppSidebar({
  firmName,
  jurisdictionName,
  packVersion,
  name,
  email,
  role,
}: AppSidebarProps) {
  return (
    <aside className="border-sidebar-border bg-sidebar sticky top-0 hidden h-svh flex-col border-r lg:flex">
      <div className="flex items-center justify-between px-5 pt-6 pb-6">
        <Wordmark href="/dashboard" tone="paper" />
        <ThemeToggle tone="sidebar" />
      </div>

      <div className="border-sidebar-border/80 bg-sidebar-active/40 mx-4 mb-6 rounded-md border px-3 py-2.5">
        <p className="text-sidebar-muted text-[0.625rem] font-medium tracking-[0.14em] uppercase">
          Workspace
        </p>
        <p className="text-sidebar-foreground mt-1 truncate text-[0.8125rem] font-medium">
          {firmName}
        </p>
      </div>

      <SidebarNav />

      <div className="mt-auto">
        <div className="border-sidebar-border/70 mx-4 mb-3 rounded-md border px-3 py-2.5">
          <div className="flex items-center justify-between gap-2">
            <p className="text-sidebar-muted text-[0.625rem] font-medium tracking-[0.14em] uppercase">
              Jurisdiction
            </p>
            <span className="bg-accent size-1.5 rounded-full" aria-hidden="true" />
          </div>
          <p className="text-sidebar-foreground mt-1 text-[0.8125rem] font-medium">
            {jurisdictionName}
          </p>
          <p className="text-sidebar-muted mt-0.5 text-[0.6875rem]">Pack {packVersion}</p>
        </div>
        <SidebarUser name={name} email={email} role={role} />
      </div>
    </aside>
  );
}
