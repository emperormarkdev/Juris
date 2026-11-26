import type { Metadata } from "next";
import { FileText, PenLine } from "lucide-react";

import { EmptyState } from "@/components/common/empty-state";
import { PageHeader } from "@/components/common/page-header";
import { Button } from "@/components/ui/button";
import { requireSessionContext } from "@/lib/auth/guards";

export const metadata: Metadata = {
  title: "Drafts",
};

export default async function DraftsPage() {
  await requireSessionContext();

  return (
    <div className="space-y-8">
      <PageHeader
        eyebrow="Drafting"
        title="Drafts"
        description="Court-formatted first drafts, version history and export to DOCX and PDF."
        actions={
          <Button size="sm" disabled title="Drafting arrives in Phase 6">
            <PenLine aria-hidden="true" className="size-3.5" />
            New draft
          </Button>
        }
      />

      <EmptyState
        icon={FileText}
        title="No drafts yet"
        description="Drafting builds on the case snapshot and strategy, inserting only Verified authorities. Unverified authorities appear as highlighted placeholders for you to resolve."
        action={
          <Button variant="outline" size="sm" disabled>
            Start a draft
          </Button>
        }
        footnote="Phase 6 · Drafting"
      />
    </div>
  );
}
