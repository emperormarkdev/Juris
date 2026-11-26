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
      <div className="flex items-center justify-between px-4 pt-5 pb-4">
        <Wordmark href="/dashboard" tone="paper" />
        <ThemeToggle tone="sidebar" />
      </div>

      <div className="border-sidebar-border mx-4 mb-4 border-b pb-3.5">
        <p className="text-sidebar-foreground truncate text-[0.8125rem] font-medium">
          {firmName}
        </p>
        <p className="text-sidebar-muted mt-0.5 truncate text-xs">
          {jurisdictionName} · v{packVersion}
        </p>
      </div>

      <SidebarNav />

      <div className="mt-auto">
        <SidebarUser name={name} email={email} role={role} />
      </div>
    </aside>
  );
}
