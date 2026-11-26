import type { Metadata } from "next";
import { ChevronRight, Plus, Users } from "lucide-react";
import Link from "next/link";

import { PageHeader } from "@/components/common/page-header";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { requireSessionContext } from "@/lib/auth/guards";
import { getMatterCounts, getRecentMatters, listFirmMembers } from "@/lib/db/queries/firms";
import { getDraftCount, getOpenDeadlineCount } from "@/lib/db/queries/matters";
import { createSupabaseServerClient } from "@/lib/db/server";
import { getDefaultPack } from "@/lib/packs/registry";
import { formatLongDate } from "@/lib/utils/dates";

export const metadata: Metadata = {
  title: "Dashboard",
};

export default async function DashboardPage() {
  const context = await requireSessionContext();
  const supabase = await createSupabaseServerClient();
  const pack = getDefaultPack();
  const apexCourt = pack.courts.find((court) => court.level === "apex");

  const [counts, recentMatters, members, draftCount, deadlineCount] = await Promise.all([
    getMatterCounts(supabase, context.firm.id),
    getRecentMatters(supabase, context.firm.id, 6),
    listFirmMembers(supabase, context.firm.id),
    getDraftCount(supabase, context.firm.id),
    getOpenDeadlineCount(supabase, context.firm.id),
  ]);

  const today = formatLongDate(new Date());

  return (
    <div className="space-y-8">
      <PageHeader
        title={context.firm.name}
        description={today}
        actions={
          <>
            <Button variant="outline" size="sm" asChild>
              <Link href="/settings/members">
                <Users aria-hidden="true" className="size-3.5" />
                Members
              </Link>
            </Button>
            <Button size="sm" asChild>
              <Link href="/matters/new">
                <Plus aria-hidden="true" className="size-3.5" />
                New matter
              </Link>
            </Button>
          </>
        }
      />

      <section
        aria-label="Workspace summary"
        className="border-border bg-card divide-border grid divide-y rounded-md border sm:grid-cols-2 sm:divide-x sm:divide-y-0 lg:grid-cols-4"
      >
        <div className="px-5 py-4">
          <p className="text-muted-foreground text-xs">Active matters</p>
          <p className="mt-1.5 text-2xl font-semibold tracking-[-0.02em] tabular-nums">
            {counts.activeMatters}
          </p>
          <p className="text-muted-foreground mt-1 text-xs">{counts.matters} total</p>
        </div>

        <div className="px-5 py-4">
          <p className="text-muted-foreground text-xs">Drafts</p>
          <p className="mt-1.5 text-2xl font-semibold tracking-[-0.02em] tabular-nums">
            {draftCount}
          </p>
          <p className="text-muted-foreground mt-1 text-xs">
            <Link
              href="/drafts"
              className="hover:text-foreground underline-offset-4 hover:underline"
            >
              Open drafts
            </Link>
          </p>
        </div>

        <div className="px-5 py-4">
          <p className="text-muted-foreground text-xs">Open deadlines</p>
          <p className="mt-1.5 text-2xl font-semibold tracking-[-0.02em] tabular-nums">
            {deadlineCount}
          </p>
          <p className="text-muted-foreground mt-1 text-xs">
            <Link
              href="/deadlines"
              className="hover:text-foreground underline-offset-4 hover:underline"
            >
              View deadlines
            </Link>
          </p>
        </div>

        <div className="px-5 py-4">
          <p className="text-muted-foreground text-xs">Members</p>
          <p className="mt-1.5 text-2xl font-semibold tracking-[-0.02em] tabular-nums">
            {members.length}
          </p>
          <p className="text-muted-foreground mt-1 text-xs">
            <Link
              href="/settings/members"
              className="hover:text-foreground underline-offset-4 hover:underline"
            >
              Manage team
            </Link>
          </p>
        </div>
      </section>

      <div className="grid gap-6 xl:grid-cols-[minmax(0,1.55fr)_minmax(18rem,0.8fr)]">
        <section aria-labelledby="recent-matters-heading">
          <div className="mb-3 flex items-center justify-between">
            <h2
              id="recent-matters-heading"
              className="text-base font-semibold tracking-[-0.015em]"
            >
              Recent matters
            </h2>
            <Link
              href="/matters"
              className="text-muted-foreground hover:text-foreground inline-flex items-center gap-0.5 rounded-sm text-xs font-medium transition-colors"
            >
              View all
              <ChevronRight aria-hidden="true" className="size-3.5" />
            </Link>
          </div>

          {recentMatters.length === 0 ? (
            <div className="border-border bg-card rounded-md border px-5 py-7">
              <div className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-center">
                <div>
                  <p className="text-sm font-medium">No matters yet</p>
                  <p className="text-muted-foreground mt-1 text-sm">
                    Create a matter to upload briefs and start working.
                  </p>
                </div>
                <Button variant="outline" size="sm" asChild>
                  <Link href="/matters/new">New matter</Link>
                </Button>
              </div>
            </div>
          ) : (
            <ul className="divide-border border-border bg-card divide-y overflow-hidden rounded-md border">
              {recentMatters.map((matter) => (
                <li key={matter.id}>
                  <Link
                    href={`/matters/${matter.id}`}
                    className="hover:bg-secondary/40 flex items-center justify-between gap-4 px-5 py-3.5 transition-colors"
                  >
                    <div className="min-w-0">
                      <p className="truncate text-sm font-medium">{matter.title}</p>
                      <p className="text-muted-foreground mt-0.5 truncate text-xs">
                        {matter.client_name || "No client"} · {matter.state_code}
                      </p>
                    </div>
                    <div className="flex items-center gap-2">
                      <Badge variant="outline">{matter.status}</Badge>
                      <ChevronRight
                        aria-hidden="true"
                        className="text-muted-foreground size-4"
                      />
                    </div>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </section>

        <aside>
          <section className="border-border bg-card overflow-hidden rounded-md border">
            <div className="border-border border-b px-5 py-3.5">
              <h2 className="text-sm font-semibold tracking-[-0.01em]">Jurisdiction</h2>
            </div>
            <div className="px-5 py-4">
              <p className="text-sm font-medium">{pack.manifest.name}</p>
              <p className="text-muted-foreground mt-0.5 text-xs">
                Pack v{pack.manifest.version} · {pack.courts.length} courts
              </p>

              <dl className="border-border mt-4 space-y-2.5 border-t pt-4 text-xs">
                <div className="flex items-start justify-between gap-4">
                  <dt className="text-muted-foreground">Apex court</dt>
                  <dd className="max-w-[12rem] text-right leading-snug font-medium">
                    {apexCourt?.name ?? "Not configured"}
                  </dd>
                </div>
                <div className="flex items-start justify-between gap-4">
                  <dt className="text-muted-foreground">Statute titles</dt>
                  <dd className="font-medium tabular-nums">{pack.legislation.length}</dd>
                </div>
                <div className="flex items-start justify-between gap-4">
                  <dt className="text-muted-foreground">Authority records</dt>
                  <dd className="font-medium tabular-nums">0</dd>
                </div>
              </dl>
            </div>
          </section>
        </aside>
      </div>
    </div>
  );
}
