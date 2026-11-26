import type { Metadata } from "next";
import { ArrowRight } from "lucide-react";
import Link from "next/link";

import { EmptyState } from "@/components/common/empty-state";
import { PageHeader } from "@/components/common/page-header";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { requireSessionContext } from "@/lib/auth/guards";
import { getRecentMatters } from "@/lib/db/queries/firms";
import { listFirmDeadlines } from "@/lib/db/queries/matters";
import { createSupabaseServerClient } from "@/lib/db/server";
import { formatShortDate } from "@/lib/utils/dates";

export const metadata: Metadata = {
  title: "Deadlines",
};

export default async function DeadlinesPage() {
  const context = await requireSessionContext();
  const supabase = await createSupabaseServerClient();
  const [deadlines, matters] = await Promise.all([
    listFirmDeadlines(supabase, context.firm.id),
    getRecentMatters(supabase, context.firm.id, 200),
  ]);
  const matterNames = new Map(matters.map((matter) => [matter.id, matter.title] as const));
  const today = new Date().toISOString().slice(0, 10);

  const open = deadlines.filter((deadline) => deadline.status === "open");
  const overdue = open.filter((deadline) => deadline.due_date < today);
  const upcoming = open.filter((deadline) => deadline.due_date >= today);
  const done = deadlines.filter((deadline) => deadline.status !== "open");

  return (
    <div className="space-y-6">
      <PageHeader
        title="Deadlines"
        description="Recorded dates across firm matters."
      />

      {deadlines.length === 0 ? (
        <EmptyState
          title="No deadlines recorded"
          description="Open a matter to add a deadline manually or extract dates from uploaded documents."
          action={
            <Button variant="outline" size="sm" asChild>
              <Link href="/matters">Go to matters</Link>
            </Button>
          }
        />
      ) : (
        <div className="space-y-6">
          <DeadlineGroup
            title="Overdue"
            deadlines={overdue}
            matterNames={matterNames}
            today={today}
          />
          <DeadlineGroup
            title="Upcoming"
            deadlines={upcoming}
            matterNames={matterNames}
            today={today}
          />
          <DeadlineGroup
            title="Completed or missed"
            deadlines={done}
            matterNames={matterNames}
            today={today}
          />
        </div>
      )}
    </div>
  );
}

function DeadlineGroup({
  title,
  deadlines,
  matterNames,
  today,
}: {
  title: string;
  deadlines: Awaited<ReturnType<typeof listFirmDeadlines>>;
  matterNames: Map<string, string>;
  today: string;
}) {
  if (deadlines.length === 0) return null;

  return (
    <section>
      <div className="mb-3 flex items-center gap-2">
        <h2 className="text-base font-semibold tracking-[-0.015em]">{title}</h2>
        <Badge variant="outline">{deadlines.length}</Badge>
      </div>
      <ul className="divide-border border-border bg-card divide-y overflow-hidden rounded-md border">
        {deadlines.map((deadline) => {
          const late = deadline.status === "open" && deadline.due_date < today;
          return (
            <li key={deadline.id}>
              <Link
                href={`/matters/${deadline.matter_id}`}
                className="hover:bg-secondary/40 flex items-center justify-between gap-4 px-5 py-4 transition-colors"
              >
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <p className="text-sm font-medium">{deadline.title}</p>
                    <Badge
                      variant={
                        late ? "notfound" : deadline.status === "done" ? "verified" : "outline"
                      }
                    >
                      {deadline.confidence}
                    </Badge>
                  </div>
                  <p className="text-muted-foreground mt-0.5 truncate text-xs">
                    {matterNames.get(deadline.matter_id) ?? "Matter"} ·{" "}
                    {formatShortDate(deadline.due_date)}
                    {deadline.basis ? ` · ${deadline.basis}` : ""}
                  </p>
                </div>
                <ArrowRight
                  aria-hidden="true"
                  className="text-muted-foreground size-4 shrink-0"
                />
              </Link>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
