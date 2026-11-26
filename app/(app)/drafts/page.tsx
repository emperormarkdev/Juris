import type { Metadata } from "next";
import { ArrowRight, PenLine } from "lucide-react";
import Link from "next/link";

import { EmptyState } from "@/components/common/empty-state";
import { PageHeader } from "@/components/common/page-header";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { requireSessionContext } from "@/lib/auth/guards";
import { getRecentMatters } from "@/lib/db/queries/firms";
import { listFirmDrafts } from "@/lib/db/queries/matters";
import { createSupabaseServerClient } from "@/lib/db/server";
import { formatShortDate } from "@/lib/utils/dates";

export const metadata: Metadata = {
  title: "Drafts",
};

export default async function DraftsPage() {
  const context = await requireSessionContext();
  const supabase = await createSupabaseServerClient();
  const [drafts, matters] = await Promise.all([
    listFirmDrafts(supabase, context.firm.id),
    getRecentMatters(supabase, context.firm.id, 200),
  ]);
  const matterNames = new Map(matters.map((matter) => [matter.id, matter.title] as const));

  return (
    <div className="space-y-6">
      <PageHeader
        title="Drafts"
        description="Working drafts across firm matters."
        actions={
          <Button size="sm" variant="outline" asChild>
            <Link href={matters.length > 0 ? "/matters" : "/matters/new"}>
              <PenLine aria-hidden="true" className="size-3.5" />
              {matters.length > 0 ? "Open a matter" : "New matter"}
            </Link>
          </Button>
        }
      />

      {drafts.length === 0 ? (
        <EmptyState
          title="No drafts yet"
          description="Open a matter to start a blank draft or generate one from its case snapshot."
          action={
            <Button variant="outline" size="sm" asChild>
              <Link href="/matters">Go to matters</Link>
            </Button>
          }
        />
      ) : (
        <ul className="divide-border border-border bg-card divide-y overflow-hidden rounded-md border">
          {drafts.map((draft) => (
            <li key={draft.id}>
              <Link
                href={`/drafts/${draft.id}`}
                className="hover:bg-secondary/40 flex items-center justify-between gap-4 px-5 py-4 transition-colors"
              >
                <div className="min-w-0">
                  <p className="truncate text-sm font-medium">{draft.title}</p>
                  <p className="text-muted-foreground mt-0.5 truncate text-xs">
                    {matterNames.get(draft.matter_id) ?? "Matter"} ·{" "}
                    {draft.doc_type.replaceAll("_", " ")} · {formatShortDate(draft.updated_at)}
                  </p>
                </div>
                <div className="flex shrink-0 items-center gap-2">
                  <Badge variant="outline">v{draft.current_version}</Badge>
                  <ArrowRight aria-hidden="true" className="text-muted-foreground size-4" />
                </div>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
