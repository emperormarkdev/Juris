import type { Metadata } from "next";
import { BriefcaseBusiness, Plus } from "lucide-react";

import { EmptyState } from "@/components/common/empty-state";
import { PageHeader } from "@/components/common/page-header";
import { Button } from "@/components/ui/button";
import { requireSessionContext } from "@/lib/auth/guards";
import { createSupabaseServerClient } from "@/lib/db/server";
import { getRecentMatters } from "@/lib/db/queries/firms";
import { formatShortDate } from "@/lib/utils/dates";

export const metadata: Metadata = {
  title: "Matters",
};

export default async function MattersPage() {
  const context = await requireSessionContext();
  const supabase = await createSupabaseServerClient();
  const matters = await getRecentMatters(supabase, context.firm.id, 50);

  return (
    <div className="space-y-8">
      <PageHeader
        eyebrow="Workspace"
        title="Matters"
        description="Each matter holds its own documents, case snapshot, strategy and drafts."
        actions={
          <Button size="sm" disabled title="Matter intake arrives in Phase 2">
            <Plus aria-hidden="true" className="size-3.5" />
            New matter
          </Button>
        }
      />

      {matters.length === 0 ? (
        <EmptyState
          icon={BriefcaseBusiness}
          title="The matter list is quiet"
          description="Matter creation, brief intake and document upload are being built next. When they arrive, this page will show every live matter for your firm, with jurisdiction and court level in view."
          action={
            <Button variant="outline" size="sm" disabled>
              Create a matter
            </Button>
          }
          footnote="Phase 2 · Matters and intake"
        />
      ) : (
        <ul className="divide-border/80 border-border bg-card divide-y overflow-hidden rounded-lg border">
          {matters.map((matter) => (
            <li
              key={matter.id}
              className="flex flex-col gap-2 px-5 py-4 sm:flex-row sm:items-center sm:justify-between"
            >
              <div className="min-w-0">
                <p className="truncate font-serif text-[0.9375rem] font-medium">
                  {matter.title}
                </p>
                <p className="text-muted-foreground mt-0.5 text-xs">
                  {matter.client_name || "No client name"} · {matter.state_code} ·{" "}
                  {formatShortDate(matter.updated_at)}
                </p>
              </div>
              <span className="border-border text-muted-foreground w-fit rounded-sm border px-2 py-0.5 text-[0.6875rem] capitalize">
                {matter.matter_type}
              </span>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
