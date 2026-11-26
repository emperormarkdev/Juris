import type { ReactNode } from "react";

import { AppSidebar } from "@/components/shell/app-sidebar";
import { MobileHeader } from "@/components/shell/mobile-header";
import { requireSessionContext } from "@/lib/auth/guards";
import { getDefaultPack } from "@/lib/packs/registry";

export const dynamic = "force-dynamic";

export default async function AppLayout({ children }: { children: ReactNode }) {
  const context = await requireSessionContext();
  const pack = getDefaultPack();

  const shellProps = {
    firmName: context.firm.name,
    jurisdictionName: pack.manifest.name,
    packVersion: pack.manifest.version,
    name: context.profile.full_name,
    email: context.profile.email,
    role: context.profile.role,
  };

  return (
    <div className="bg-background min-h-svh lg:grid lg:grid-cols-[17rem_minmax(0,1fr)]">
      <a href="#main-content" className="skip-link">
        Skip to content
      </a>
      <AppSidebar {...shellProps} />

      <div className="flex min-h-svh flex-col">
        <MobileHeader {...shellProps} />
        <main id="main-content" className="flex-1 px-4 py-6 sm:px-8 sm:py-8 lg:px-10 xl:px-14">
          <div className="animate-rise mx-auto w-full max-w-[82rem]">{children}</div>
        </main>
      </div>
    </div>
  );
}
