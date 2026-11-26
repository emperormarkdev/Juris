import type { Metadata } from "next";
import { ChevronRight, Plus } from "lucide-react";
import Link from "next/link";

import { EmptyState } from "@/components/common/empty-state";
import { PageHeader } from "@/components/common/page-header";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { requireSessionContext } from "@/lib/auth/guards";
import { getRecentMatters } from "@/lib/db/queries/firms";
import { createSupabaseServerClient } from "@/lib/db/server";
import { formatShortDate } from "@/lib/utils/dates";

export const metadata: Metadata = {
  title: "Matters",
};

export default async function MattersPage() {
  const context = await requireSessionContext();
  const supabase = await createSupabaseServerClient();
  const matters = await getRecentMatters(supabase, context.firm.id, 50);

  return (
    <div className="space-y-6">
      <PageHeader
        title="Matters"
        description="Active and archived firm matters."
        actions={
          <Button size="sm" asChild>
            <Link href="/matters/new">
              <Plus aria-hidden="true" className="size-3.5" />
              New matter
            </Link>
          </Button>
        }
      />

      {matters.length === 0 ? (
        <EmptyState
          title="No matters yet"
          description="Create a matter to upload briefs, track deadlines, and draft filings."
          action={
            <Button variant="outline" size="sm" asChild>
              <Link href="/matters/new">Create matter</Link>
            </Button>
          }
        />
      ) : (
        <ul className="divide-border border-border bg-card divide-y overflow-hidden rounded-md border">
          {matters.map((matter) => (
            <li key={matter.id}>
              <Link
                href={`/matters/${matter.id}`}
                className="hover:bg-secondary/40 flex items-center justify-between gap-4 px-5 py-4 transition-colors"
              >
                <div className="min-w-0">
                  <p className="truncate text-sm font-medium">{matter.title}</p>
                  <p className="text-muted-foreground mt-0.5 truncate text-xs">
                    {matter.client_name || "No client name"} · {matter.state_code}
                    {matter.court_name ? ` · ${matter.court_name}` : ""} ·{" "}
                    {formatShortDate(matter.updated_at)}
                  </p>
                </div>
                <div className="flex shrink-0 items-center gap-2">
                  <Badge variant={matter.status === "active" ? "verified" : "outline"}>
                    {matter.matter_type}
                  </Badge>
                  <ChevronRight aria-hidden="true" className="text-muted-foreground size-4" />
                </div>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
