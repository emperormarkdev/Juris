import type { Metadata } from "next";
import {
  ArrowUpRight,
  BriefcaseBusiness,
  Check,
  ChevronRight,
  FileText,
  Scale,
  Users,
} from "lucide-react";
import Link from "next/link";

import { SampleDataBadge } from "@/components/common/sample-data-badge";
import { PageHeader } from "@/components/common/page-header";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { requireSessionContext } from "@/lib/auth/guards";
import { getMatterCounts, getRecentMatters, listFirmMembers } from "@/lib/db/queries/firms";
import { createSupabaseServerClient } from "@/lib/db/server";
import { getDefaultPack } from "@/lib/packs/registry";
import { formatLongDate, greetingFor } from "@/lib/utils/dates";

export const metadata: Metadata = {
  title: "Dashboard",
};

export default async function DashboardPage() {
  const context = await requireSessionContext();
  const supabase = await createSupabaseServerClient();
  const pack = getDefaultPack();
  const apexCourt = pack.courts.find((court) => court.level === "apex");

  const [counts, recentMatters, members] = await Promise.all([
    getMatterCounts(supabase, context.firm.id),
    getRecentMatters(supabase, context.firm.id, 4),
    listFirmMembers(supabase, context.firm.id),
  ]);

  const firstName = context.profile.full_name.trim().split(/\s+/)[0] || "there";
  const today = formatLongDate(new Date());

  return (
    <div className="space-y-8">
      <PageHeader
        eyebrow="Dashboard"
        title={`${greetingFor()}, ${firstName}.`}
        description={`${today} · ${context.firm.name}`}
        actions={
          <>
            <Button variant="outline" size="sm" asChild>
              <Link href="/settings/members">
                <Users aria-hidden="true" className="size-3.5" />
                Members
              </Link>
            </Button>
            <Button size="sm" disabled title="Matter intake arrives in Phase 2">
              New matter
              <span className="text-[0.625rem] font-normal opacity-70">Phase 2</span>
            </Button>
          </>
        }
      />

      <section aria-label="Workspace summary" className="grid gap-4 sm:grid-cols-3">
        <div className="border-border bg-card rounded-lg border p-5">
          <div className="flex items-center justify-between">
            <p className="text-muted-foreground text-xs font-medium tracking-[0.12em] uppercase">
              Active matters
            </p>
            <BriefcaseBusiness
              aria-hidden="true"
              className="text-muted-foreground/70 size-4"
              strokeWidth={1.6}
            />
          </div>
          <p className="serif-numerals mt-6 font-serif text-[2.4rem] leading-none font-medium tracking-[-0.03em]">
            {counts.activeMatters}
          </p>
          <p className="text-muted-foreground mt-2 text-xs">
            {counts.matters} total in this workspace
          </p>
        </div>

        <div className="border-border bg-card rounded-lg border p-5">
          <div className="flex items-center justify-between">
            <p className="text-muted-foreground text-xs font-medium tracking-[0.12em] uppercase">
              Drafts
            </p>
            <FileText
              aria-hidden="true"
              className="text-muted-foreground/70 size-4"
              strokeWidth={1.6}
            />
          </div>
          <p className="serif-numerals mt-6 font-serif text-[2.4rem] leading-none font-medium tracking-[-0.03em]">
            0
          </p>
          <p className="text-muted-foreground mt-2 text-xs">Drafting arrives in Phase 6</p>
        </div>

        <div className="border-border bg-card rounded-lg border p-5">
          <div className="flex items-center justify-between">
            <p className="text-muted-foreground text-xs font-medium tracking-[0.12em] uppercase">
              Firm members
            </p>
            <Users
              aria-hidden="true"
              className="text-muted-foreground/70 size-4"
              strokeWidth={1.6}
            />
          </div>
          <p className="serif-numerals mt-6 font-serif text-[2.4rem] leading-none font-medium tracking-[-0.03em]">
            {members.length}
          </p>
          <p className="text-muted-foreground mt-2 text-xs">
            {context.profile.role === "owner" ? "Managed in Settings" : "View in Settings"}
          </p>
        </div>
      </section>

      <div className="grid gap-6 xl:grid-cols-[minmax(0,1.55fr)_minmax(20rem,0.85fr)]">
        <div className="space-y-6">
          <section aria-labelledby="recent-matters-heading">
            <div className="mb-3 flex items-center justify-between">
              <h2
                id="recent-matters-heading"
                className="font-serif text-xl font-medium tracking-[-0.015em]"
              >
                Recent matters
              </h2>
              <Link
                href="/matters"
                className="text-accent inline-flex items-center gap-1 rounded-sm text-xs font-medium underline-offset-4 hover:underline"
              >
                View all
                <ChevronRight aria-hidden="true" className="size-3.5" />
              </Link>
            </div>

            {recentMatters.length === 0 ? (
              <div className="border-border bg-card/50 rounded-lg border border-dashed px-6 py-10">
                <div className="flex flex-col items-start gap-5 sm:flex-row sm:items-center sm:justify-between">
                  <div className="flex items-start gap-4">
                    <div className="border-border bg-card text-muted-foreground flex size-10 shrink-0 items-center justify-center rounded-md border">
                      <BriefcaseBusiness
                        aria-hidden="true"
                        className="size-4.5"
                        strokeWidth={1.6}
                      />
                    </div>
                    <div>
                      <p className="font-serif text-base font-medium">No matters yet</p>
                      <p className="text-muted-foreground mt-1 max-w-md text-sm leading-relaxed">
                        Matter intake, brief upload and the three-pane workspace arrive in the
                        next phase.
                      </p>
                    </div>
                  </div>
                  <Button variant="outline" size="sm" disabled>
                    New matter
                  </Button>
                </div>
              </div>
            ) : (
              <ul className="divide-border/80 border-border bg-card divide-y overflow-hidden rounded-lg border">
                {recentMatters.map((matter) => (
                  <li key={matter.id}>
                    <div className="flex items-center justify-between gap-4 px-5 py-4">
                      <div className="min-w-0">
                        <p className="truncate font-serif text-[0.9375rem] font-medium">
                          {matter.title}
                        </p>
                        <p className="text-muted-foreground mt-0.5 truncate text-xs">
                          {matter.client_name || "No client name"} · {matter.state_code}
                        </p>
                      </div>
                      <Badge variant="outline">{matter.status}</Badge>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </section>

          <section
            aria-labelledby="setup-heading"
            className="border-border bg-card rounded-lg border"
          >
            <div className="border-border/80 border-b px-5 py-4">
              <h2
                id="setup-heading"
                className="font-serif text-lg font-medium tracking-[-0.01em]"
              >
                Foundation status
              </h2>
            </div>
            <ul className="divide-border/70 divide-y">
              <li className="flex items-start gap-3 px-5 py-4">
                <span className="bg-verified-soft text-verified mt-0.5 flex size-5 shrink-0 items-center justify-center rounded-full">
                  <Check aria-hidden="true" className="size-3" strokeWidth={2.4} />
                </span>
                <div>
                  <p className="text-sm font-medium">Firm workspace created</p>
                  <p className="text-muted-foreground mt-0.5 text-xs leading-relaxed">
                    {context.firm.name} ·{" "}
                    {context.profile.role === "owner" ? "Owner" : "Member"}
                  </p>
                </div>
              </li>
              <li className="flex items-start gap-3 px-5 py-4">
                <span className="bg-verified-soft text-verified mt-0.5 flex size-5 shrink-0 items-center justify-center rounded-full">
                  <Check aria-hidden="true" className="size-3" strokeWidth={2.4} />
                </span>
                <div>
                  <p className="text-sm font-medium">Jurisdiction pack registered</p>
                  <p className="text-muted-foreground mt-0.5 text-xs leading-relaxed">
                    {pack.manifest.name} · {pack.manifest.version} · configuration only
                  </p>
                </div>
              </li>
              <li className="flex items-start gap-3 px-5 py-4">
                <span className="border-border text-muted-foreground mt-0.5 flex size-5 shrink-0 items-center justify-center rounded-full border">
                  <span
                    aria-hidden="true"
                    className="bg-muted-foreground/40 size-1.5 rounded-full"
                  />
                </span>
                <div>
                  <p className="text-muted-foreground text-sm font-medium">First matter</p>
                  <p className="text-muted-foreground mt-0.5 text-xs leading-relaxed">
                    Intake and document extraction arrive in Phase 2.
                  </p>
                </div>
              </li>
            </ul>
          </section>
        </div>

        <aside className="space-y-6">
          <section className="border-border bg-card overflow-hidden rounded-lg border">
            <div className="border-border/80 border-b px-5 py-4">
              <div className="flex items-center justify-between gap-3">
                <h2 className="font-serif text-lg font-medium tracking-[-0.01em]">
                  Jurisdiction
                </h2>
                <SampleDataBadge />
              </div>
            </div>
            <div className="px-5 py-5">
              <div className="flex items-start gap-3">
                <div className="border-border bg-background/60 text-accent flex size-9 shrink-0 items-center justify-center rounded-md border">
                  <Scale aria-hidden="true" className="size-4" strokeWidth={1.6} />
                </div>
                <div>
                  <p className="font-serif text-base font-medium">{pack.manifest.name}</p>
                  <p className="text-muted-foreground mt-0.5 text-xs">
                    Pack {pack.manifest.version} · {pack.courts.length} courts configured
                  </p>
                </div>
              </div>

              <dl className="border-border/70 mt-5 space-y-3 border-t pt-4 text-xs">
                <div className="flex items-start justify-between gap-4">
                  <dt className="text-muted-foreground">Apex court</dt>
                  <dd className="max-w-[12rem] text-right leading-snug font-medium">
                    {apexCourt?.name ?? "Not configured"}
                  </dd>
                </div>
                <div className="flex items-start justify-between gap-4">
                  <dt className="text-muted-foreground">Statute titles</dt>
                  <dd className="font-medium">{pack.legislation.length}</dd>
                </div>
                <div className="flex items-start justify-between gap-4">
                  <dt className="text-muted-foreground">Authority records</dt>
                  <dd className="font-medium">0</dd>
                </div>
                <div className="flex items-start justify-between gap-4">
                  <dt className="text-muted-foreground">Citation formats</dt>
                  <dd className="text-right font-medium">Awaiting confirmation</dd>
                </div>
              </dl>

              <p className="border-border/70 text-muted-foreground mt-4 border-t pt-4 text-[0.6875rem] leading-relaxed">
                No statutory text or case law is bundled. Authority retrieval activates when a
                licensed or verified source is connected.
              </p>
            </div>
          </section>

          <section className="border-border bg-card rounded-lg border p-5">
            <p className="text-accent text-[0.6875rem] font-medium tracking-[0.14em] uppercase">
              Next phase
            </p>
            <h2 className="mt-2 font-serif text-lg font-medium tracking-[-0.01em]">
              Bring in the first brief.
            </h2>
            <p className="text-muted-foreground mt-2 text-sm leading-relaxed">
              Matter intake, uploads and the three-pane reading workspace are scoped for Phase
              2.
            </p>
            <Button variant="link" size="sm" className="mt-3 h-auto p-0" asChild>
              <Link href="/research">
                Explore the foundation
                <ArrowUpRight aria-hidden="true" className="size-3.5" />
              </Link>
            </Button>
          </section>
        </aside>
      </div>
    </div>
  );
}
