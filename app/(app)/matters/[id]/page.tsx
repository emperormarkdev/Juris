import type { Metadata } from "next";
import { Archive, ArrowLeft, RotateCcw } from "lucide-react";
import Link from "next/link";
import { notFound } from "next/navigation";

import { setMatterStatusAction } from "@/app/(app)/matters/actions";
import { FlashMessage } from "@/components/common/flash-message";
import { PageHeader } from "@/components/common/page-header";
import { AuthoritiesPanel } from "@/components/matters/authorities-panel";
import { DeadlinePanel } from "@/components/matters/deadline-panel";
import { DocumentPanel } from "@/components/matters/document-panel";
import { DraftsPanel } from "@/components/matters/drafts-panel";
import { NotesPanel } from "@/components/matters/notes-panel";
import { OpposingPanel } from "@/components/matters/opposing-panel";
import { SnapshotPanel } from "@/components/matters/snapshot-panel";
import { StrategyPanel } from "@/components/matters/strategy-panel";
import { Badge } from "@/components/ui/badge";
import { SubmitButton } from "@/components/common/submit-button";
import { isAiConfigured } from "@/lib/ai/provider";
import { requireSessionContext } from "@/lib/auth/guards";
import {
  getLatestOpposing,
  getLatestSnapshot,
  getLatestStrategy,
  getMatterById,
  listMatterAuthorities,
  listMatterDeadlines,
  listMatterDocuments,
  listMatterDrafts,
  listMatterNotes,
} from "@/lib/db/queries/matters";
import { listFirmMembers } from "@/lib/db/queries/firms";
import { createSupabaseServerClient } from "@/lib/db/server";
import { formatShortDate } from "@/lib/utils/dates";

export const metadata: Metadata = {
  title: "Matter",
};

function value(input: string | string[] | undefined): string | null {
  if (Array.isArray(input)) return input[0] ?? null;
  return input ?? null;
}

export default async function MatterPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const { id } = await params;
  const query = await searchParams;
  const context = await requireSessionContext();
  const supabase = await createSupabaseServerClient();

  const matter = await getMatterById(supabase, context.firm.id, id);
  if (!matter) notFound();

  const [
    documents,
    snapshot,
    strategy,
    opposing,
    notes,
    deadlines,
    drafts,
    authorities,
    members,
  ] = await Promise.all([
    listMatterDocuments(supabase, matter.id),
    getLatestSnapshot(supabase, matter.id),
    getLatestStrategy(supabase, matter.id),
    getLatestOpposing(supabase, matter.id),
    listMatterNotes(supabase, matter.id),
    listMatterDeadlines(supabase, matter.id),
    listMatterDrafts(supabase, matter.id),
    listMatterAuthorities(supabase, matter.id),
    listFirmMembers(supabase, context.firm.id),
  ]);

  const authorNames = new Map(
    members.map((member) => [member.id, member.full_name || member.email] as const),
  );
  const canWrite = context.profile.role === "owner" || context.profile.role === "lawyer";
  const aiConfigured = isAiConfigured();

  return (
    <div className="space-y-6">
      <Link
        href="/matters"
        className="text-muted-foreground hover:text-foreground inline-flex items-center gap-1.5 text-xs transition-colors"
      >
        <ArrowLeft aria-hidden="true" className="size-3.5" />
        Matters
      </Link>

      <PageHeader
        title={matter.title}
        description={`${matter.client_name || "No client name"} · ${matter.matter_type} · ${matter.state_code}${matter.court_name ? ` · ${matter.court_name}` : ""}`}
        actions={
          <>
            <Badge variant={matter.status === "active" ? "verified" : "outline"}>
              {matter.status}
            </Badge>
            {canWrite ? (
              <form
                action={setMatterStatusAction.bind(
                  null,
                  matter.id,
                  matter.status === "archived" ? "active" : "archived",
                )}
              >
                <SubmitButton variant="outline" size="sm" pendingLabel="Updating…">
                  {matter.status === "archived" ? (
                    <RotateCcw aria-hidden="true" className="size-3.5" />
                  ) : (
                    <Archive aria-hidden="true" className="size-3.5" />
                  )}
                  {matter.status === "archived" ? "Reopen" : "Archive"}
                </SubmitButton>
              </form>
            ) : null}
          </>
        }
      />

      <FlashMessage error={value(query.error)} notice={value(query.notice)} />

      <nav
        aria-label="Matter sections"
        className="border-border -mx-1 flex gap-1 overflow-x-auto border-b pb-2 text-xs"
      >
        {[
          { href: "#documents", label: "Documents", count: documents.length },
          { href: "#snapshot", label: "Snapshot" },
          { href: "#strategy", label: "Strategy" },
          { href: "#opposing", label: "Opposing" },
          { href: "#drafts", label: "Drafts", count: drafts.length },
          { href: "#deadlines", label: "Deadlines", count: deadlines.length },
          { href: "#notes", label: "Notes", count: notes.length },
          { href: "#authorities", label: "Authorities", count: authorities.length },
        ].map((item) => (
          <a
            key={item.href}
            href={item.href}
            className="text-muted-foreground hover:bg-secondary hover:text-foreground inline-flex shrink-0 items-center gap-1.5 rounded-md px-2.5 py-1.5 font-medium transition-colors"
          >
            <span>{item.label}</span>
            {typeof item.count === "number" ? (
              <span className="text-muted-foreground/80 tabular-nums">{item.count}</span>
            ) : null}
          </a>
        ))}
      </nav>

      <div className="grid gap-6 xl:grid-cols-[minmax(0,1.55fr)_minmax(20rem,0.75fr)]">
        <div className="space-y-6">
          <section className="border-border bg-card rounded-md border p-5">
            <dl className="grid gap-4 text-xs sm:grid-cols-3">
              <div>
                <dt className="text-muted-foreground">Side</dt>
                <dd className="mt-1 font-medium capitalize">{matter.side}</dd>
              </div>
              <div>
                <dt className="text-muted-foreground">Court</dt>
                <dd className="mt-1 font-medium">{matter.court_name ?? "Not assigned"}</dd>
              </div>
              <div>
                <dt className="text-muted-foreground">Suit number</dt>
                <dd className="mt-1 font-medium">{matter.suit_number ?? "Not recorded"}</dd>
              </div>
              <div>
                <dt className="text-muted-foreground">Criminal regime</dt>
                <dd className="mt-1 font-medium capitalize">
                  {matter.criminal_law_regime.replaceAll("_", " ")}
                </dd>
              </div>
              <div>
                <dt className="text-muted-foreground">Opened</dt>
                <dd className="mt-1 font-medium">{formatShortDate(matter.created_at)}</dd>
              </div>
              <div>
                <dt className="text-muted-foreground">Last activity</dt>
                <dd className="mt-1 font-medium">{formatShortDate(matter.updated_at)}</dd>
              </div>
            </dl>
            {matter.brief_summary ? (
              <div className="border-border mt-4 border-t pt-4">
                <p className="text-muted-foreground text-xs font-medium">Brief summary</p>
                <p className="mt-1.5 text-sm leading-relaxed whitespace-pre-wrap">
                  {matter.brief_summary}
                </p>
              </div>
            ) : null}
          </section>

          <div id="documents" className="scroll-mt-20">
            <DocumentPanel matterId={matter.id} documents={documents} canWrite={canWrite} />
          </div>

          <div id="snapshot" className="scroll-mt-20">
            <SnapshotPanel
              matterId={matter.id}
              snapshot={snapshot}
              documents={documents}
              canWrite={canWrite}
              aiConfigured={aiConfigured}
            />
          </div>

          <div id="strategy" className="scroll-mt-20">
            <StrategyPanel
              matterId={matter.id}
              strategy={strategy}
              canWrite={canWrite}
              aiConfigured={aiConfigured}
              hasSnapshot={Boolean(snapshot)}
            />
          </div>

          <div id="opposing" className="scroll-mt-20">
            <OpposingPanel
              matterId={matter.id}
              opposing={opposing}
              canWrite={canWrite}
              aiConfigured={aiConfigured}
              hasSnapshot={Boolean(snapshot)}
            />
          </div>

          <div id="drafts" className="scroll-mt-20">
            <DraftsPanel
              matterId={matter.id}
              drafts={drafts}
              canWrite={canWrite}
              aiConfigured={aiConfigured}
              hasSnapshot={Boolean(snapshot)}
            />
          </div>
        </div>

        <aside className="space-y-6">
          <div id="deadlines" className="scroll-mt-20">
            <DeadlinePanel
              matterId={matter.id}
              deadlines={deadlines}
              canWrite={canWrite}
              aiConfigured={aiConfigured}
            />
          </div>
          <div id="notes" className="scroll-mt-20">
            <NotesPanel
              matterId={matter.id}
              notes={notes}
              authorNames={authorNames}
              currentUserId={context.profile.id}
              isOwner={context.profile.role === "owner"}
            />
          </div>
          <div id="authorities" className="scroll-mt-20">
            <AuthoritiesPanel matterId={matter.id} authorities={authorities} />
          </div>
        </aside>
      </div>
    </div>
  );
}
