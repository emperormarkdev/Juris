import type { Metadata } from "next";

import { FirmForm } from "@/components/settings/firm-form";
import { requireSessionContext } from "@/lib/auth/guards";
import { getDefaultPack } from "@/lib/packs/registry";
import { formatShortDate } from "@/lib/utils/dates";

export const metadata: Metadata = {
  title: "Firm settings",
};

export default async function FirmSettingsPage() {
  const context = await requireSessionContext();
  const pack = getDefaultPack();
  const isOwner = context.profile.role === "owner";

  return (
    <div className="grid gap-6 lg:grid-cols-[minmax(0,1.35fr)_minmax(18rem,0.65fr)]">
      <section className="border-border bg-card rounded-md border">
        <div className="border-border border-b px-5 py-3.5">
          <h2 className="text-sm font-semibold tracking-[-0.01em]">Firm details</h2>
        </div>
        <div className="p-5">
          <FirmForm defaultName={context.firm.name} disabled={!isOwner} />
        </div>
      </section>

      <aside>
        <section className="border-border bg-card rounded-md border p-5">
          <h2 className="text-sm font-semibold tracking-[-0.01em]">Workspace</h2>
          <dl className="mt-4 space-y-2.5 text-xs">
            <div className="flex items-start justify-between gap-4">
              <dt className="text-muted-foreground">Plan</dt>
              <dd className="font-medium capitalize">{context.firm.plan}</dd>
            </div>
            <div className="flex items-start justify-between gap-4">
              <dt className="text-muted-foreground">Jurisdiction</dt>
              <dd className="text-right font-medium">{pack.manifest.name}</dd>
            </div>
            <div className="flex items-start justify-between gap-4">
              <dt className="text-muted-foreground">Pack version</dt>
              <dd className="font-medium">{pack.manifest.version}</dd>
            </div>
            <div className="flex items-start justify-between gap-4">
              <dt className="text-muted-foreground">Created</dt>
              <dd className="font-medium">{formatShortDate(context.firm.created_at)}</dd>
            </div>
          </dl>
        </section>
      </aside>
    </div>
  );
}
