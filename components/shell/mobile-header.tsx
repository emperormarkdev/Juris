import { Wordmark } from "@/components/brand/wordmark";
import { MobileNav } from "@/components/shell/mobile-nav";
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
    <header className="border-border/80 bg-background/95 sticky top-0 z-30 flex h-14 items-center gap-3 border-b px-4 backdrop-blur-sm lg:hidden">
      <MobileNav {...props} />
      <div className="flex flex-1 items-center justify-center">
        <Wordmark href="/dashboard" showRule={false} />
      </div>
      <span aria-hidden="true" className="size-9" />
    </header>
  );
}
