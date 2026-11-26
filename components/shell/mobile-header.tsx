import { Wordmark } from "@/components/brand/wordmark";
import { MobileNav } from "@/components/shell/mobile-nav";
import { ThemeToggle } from "@/components/shell/theme-toggle";
import type { UserRole } from "@/lib/db/types";

interface MobileHeaderProps {
  firmName: string;
  jurisdictionName: string;
  packVersion: string;
  name: string;
  email: string;
  role: UserRole;
}

export function MobileHeader(props: MobileHeaderProps) {
  return (
    <header className="border-border bg-background/95 sticky top-0 z-30 flex h-14 items-center justify-between gap-3 border-b px-4 backdrop-blur-sm lg:hidden">
      <MobileNav {...props} />
      <Wordmark href="/dashboard" />
      <ThemeToggle />
    </header>
  );
}
