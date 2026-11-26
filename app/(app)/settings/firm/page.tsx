import type { Metadata } from "next";

import { SampleDataBadge } from "@/components/common/sample-data-badge";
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
      <section className="border-border bg-card rounded-lg border">
        <div className="border-border/80 border-b px-5 py-4">
          <h2 className="font-serif text-lg font-medium tracking-[-0.01em]">Firm details</h2>
          <p className="text-muted-foreground mt-1 text-xs">
            The workspace name is visible to every member of your firm.
          </p>
        </div>
        <div className="p-5">
          <FirmForm defaultName={context.firm.name} disabled={!isOwner} />
        </div>
      </section>

      <aside className="space-y-4">
        <section className="border-border bg-card rounded-lg border p-5">
          <div className="flex items-start justify-between gap-3">
            <p className="text-muted-foreground text-[0.6875rem] font-medium tracking-[0.14em] uppercase">
              Workspace
            </p>
            <SampleDataBadge />
          </div>
          <dl className="mt-4 space-y-3 text-xs">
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

        <p className="text-muted-foreground px-1 text-[0.6875rem] leading-relaxed">
          Billing is a placeholder in this build. No payment provider is connected.
        </p>
      </aside>
    </div>
  );
}
