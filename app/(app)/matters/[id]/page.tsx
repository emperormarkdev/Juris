import type { Metadata } from "next";
import { Archive, ArrowLeft, ArrowRight, RotateCcw } from "lucide-react";
import Link from "next/link";
import { notFound } from "next/navigation";

import { generateSnapshotAction, setMatterStatusAction } from "@/app/(app)/matters/actions";
import { FlashMessage } from "@/components/common/flash-message";
import { PageHeader } from "@/components/common/page-header";
import { SubmitButton } from "@/components/common/submit-button";
import { AuthoritiesPanel } from "@/components/matters/authorities-panel";
import { DeadlinePanel } from "@/components/matters/deadline-panel";
import { DocumentPanel } from "@/components/matters/document-panel";
import { DraftsPanel } from "@/components/matters/drafts-panel";
import { NotesPanel } from "@/components/matters/notes-panel";
import { OpposingPanel } from "@/components/matters/opposing-panel";
import { SnapshotPanel } from "@/components/matters/snapshot-panel";
import { StrategyPanel } from "@/components/matters/strategy-panel";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { isAiConfigured } from "@/lib/ai/provider";
import { requireSessionContext } from "@/lib/auth/guards";
import { listFirmMembers } from "@/lib/db/queries/firms";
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
import { createSupabaseServerClient } from "@/lib/db/server";
import { cn } from "@/lib/utils/cn";
import { formatShortDate } from "@/lib/utils/dates";

export const metadata: Metadata = {
  title: "Matter",
};

type MatterTab = "overview" | "analysis" | "drafts" | "activity";

function value(input: string | string[] | undefined): string | null {
  if (Array.isArray(input)) return input[0] ?? null;
  return input ?? null;
}

function parseTab(raw: string | null): MatterTab {
  if (raw === "analysis" || raw === "drafts" || raw === "activity") return raw;
  return "overview";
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
  const activeTab = parseTab(value(query.tab));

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
  const hasContext = documents.length > 0 || Boolean(matter.brief_summary?.trim());

  const subtitleParts = [
    matter.client_name || null,
    matter.matter_type,
    matter.state_code,
    matter.court_name || null,
  ].filter(Boolean);

  const tabs: Array<{ id: MatterTab; label: string; count?: number }> = [
    { id: "overview", label: "Overview", count: documents.length || undefined },
    { id: "analysis", label: "Analysis" },
    { id: "drafts", label: "Drafts", count: drafts.length || undefined },
    {
      id: "activity",
      label: "Notes & Dates",
      count: deadlines.length + notes.length + authorities.length || undefined,
    },
  ];

  return (
    <div className="space-y-5">
      <Link
        href="/matters"
        className="text-muted-foreground hover:text-foreground inline-flex items-center gap-1.5 text-xs transition-colors"
      >
        <ArrowLeft aria-hidden="true" className="size-3.5" />
        Matters
      </Link>

      <PageHeader
        title={matter.title}
        description={subtitleParts.join(" · ")}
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
        aria-label="Matter workspace"
        className="border-border -mx-1 flex gap-1 overflow-x-auto border-b"
      >
        {tabs.map((tab) => {
          const isActive = activeTab === tab.id;
          const href = tab.id === "overview" ? `/matters/${matter.id}` : `/matters/${matter.id}?tab=${tab.id}`;
          return (
            <Link
              key={tab.id}
              href={href}
              aria-current={isActive ? "page" : undefined}
              className={cn(
                "relative inline-flex shrink-0 items-center gap-1.5 px-3 py-2.5 text-sm transition-colors",
                isActive
                  ? "text-foreground after:bg-foreground font-medium after:absolute after:inset-x-2 after:-bottom-px after:h-0.5"
                  : "text-muted-foreground hover:text-foreground",
              )}
            >
              <span>{tab.label}</span>
              {typeof tab.count === "number" ? (
                <span className="text-muted-foreground text-xs tabular-nums">{tab.count}</span>
              ) : null}
            </Link>
          );
        })}
      </nav>

      {activeTab === "overview" ? (
        <div className="space-y-5">
          {canWrite && !snapshot ? (
            <div className="border-border bg-secondary/50 flex flex-col gap-3 rounded-md border px-4 py-3.5 sm:flex-row sm:items-center sm:justify-between">
              <div className="min-w-0">
                <p className="text-sm font-medium">
                  {hasContext
                    ? "Ready to analyse this matter"
                    : "Start by adding your brief or documents"}
                </p>
                <p className="text-muted-foreground mt-0.5 text-xs">
                  {hasContext
                    ? "Generate a case snapshot to unlock strategy, opposing analysis, and AI drafting."
                    : "Upload a PDF or DOCX below so Juris can read the facts."}
                </p>
              </div>
              {hasContext ? (
                <form action={generateSnapshotAction.bind(null, matter.id)} className="shrink-0">
                  <SubmitButton
                    size="sm"
                    pendingLabel="Analysing…"
                    disabled={!aiConfigured}
                    title={aiConfigured ? undefined : "Configure your AI API key to enable analysis"}
                  >
                    Generate snapshot
                    <ArrowRight aria-hidden="true" className="size-3.5" />
                  </SubmitButton>
                </form>
              ) : null}
            </div>
          ) : snapshot && drafts.length === 0 ? (
            <div className="border-border bg-secondary/50 flex flex-col gap-3 rounded-md border px-4 py-3.5 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <p className="text-sm font-medium">Case snapshot ready</p>
                <p className="text-muted-foreground mt-0.5 text-xs">
                  Review your analysis or generate a first draft.
                </p>
              </div>
              <div className="flex shrink-0 items-center gap-2">
                <Button variant="outline" size="sm" asChild>
                  <Link href={`/matters/${matter.id}?tab=analysis`}>View analysis</Link>
                </Button>
                <Button size="sm" asChild>
                  <Link href={`/matters/${matter.id}?tab=drafts`}>
                    Create draft
                    <ArrowRight aria-hidden="true" className="size-3.5" />
                  </Link>
                </Button>
              </div>
            </div>
          ) : null}

          <DocumentPanel matterId={matter.id} documents={documents} canWrite={canWrite} />

          <section className="border-border bg-card rounded-md border p-5">
            <h2 className="text-sm font-semibold tracking-[-0.01em]">Case details</h2>
            <dl className="mt-3 grid grid-cols-2 gap-x-4 gap-y-3 text-xs sm:grid-cols-3">
              <div>
                <dt className="text-muted-foreground">Acting for</dt>
                <dd className="mt-0.5 font-medium capitalize">{matter.side}</dd>
              </div>
              <div>
                <dt className="text-muted-foreground">State</dt>
                <dd className="mt-0.5 font-medium">{matter.state_code}</dd>
              </div>
              <div>
                <dt className="text-muted-foreground">Opened</dt>
                <dd className="mt-0.5 font-medium">{formatShortDate(matter.created_at)}</dd>
              </div>
              {matter.court_name ? (
                <div>
                  <dt className="text-muted-foreground">Court</dt>
                  <dd className="mt-0.5 font-medium">{matter.court_name}</dd>
                </div>
              ) : null}
              {matter.suit_number ? (
                <div>
                  <dt className="text-muted-foreground">Suit number</dt>
                  <dd className="mt-0.5 font-medium">{matter.suit_number}</dd>
                </div>
              ) : null}
              {matter.matter_type === "criminal" ? (
                <div>
                  <dt className="text-muted-foreground">Criminal regime</dt>
                  <dd className="mt-0.5 font-medium capitalize">
                    {matter.criminal_law_regime.replaceAll("_", " ")}
                  </dd>
                </div>
              ) : null}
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
        </div>
      ) : null}

      {activeTab === "analysis" ? (
        <div className="space-y-5">
          <SnapshotPanel
            matterId={matter.id}
            snapshot={snapshot}
            documents={documents}
            canWrite={canWrite}
            aiConfigured={aiConfigured}
          />
          {snapshot ? (
            <>
              <StrategyPanel
                matterId={matter.id}
                strategy={strategy}
                canWrite={canWrite}
                aiConfigured={aiConfigured}
                hasSnapshot
              />
              <OpposingPanel
                matterId={matter.id}
                opposing={opposing}
                canWrite={canWrite}
                aiConfigured={aiConfigured}
                hasSnapshot
              />
            </>
          ) : null}
        </div>
      ) : null}

      {activeTab === "drafts" ? (
        <DraftsPanel
          matterId={matter.id}
          drafts={drafts}
          canWrite={canWrite}
          aiConfigured={aiConfigured}
          hasSnapshot={Boolean(snapshot)}
        />
      ) : null}

      {activeTab === "activity" ? (
        <div className="grid gap-5 lg:grid-cols-2">
          <div className="space-y-5">
            <DeadlinePanel
              matterId={matter.id}
              deadlines={deadlines}
              canWrite={canWrite}
              aiConfigured={aiConfigured}
            />
            <AuthoritiesPanel matterId={matter.id} authorities={authorities} />
          </div>
          <NotesPanel
            matterId={matter.id}
            notes={notes}
            authorNames={authorNames}
            currentUserId={context.profile.id}
            isOwner={context.profile.role === "owner"}
          />
        </div>
      ) : null}
    </div>
  );
}
