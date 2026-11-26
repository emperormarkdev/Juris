import type { Metadata } from "next";
import { ArrowLeft, History, Trash2 } from "lucide-react";
import Link from "next/link";
import { notFound } from "next/navigation";

import { deleteDraftAction, restoreDraftVersionAction } from "@/app/(app)/drafts/actions";
import { FlashMessage } from "@/components/common/flash-message";
import { PageHeader } from "@/components/common/page-header";
import { SubmitButton } from "@/components/common/submit-button";
import { DraftEditor } from "@/components/drafts/draft-editor";
import { Badge } from "@/components/ui/badge";
import { requireSessionContext } from "@/lib/auth/guards";
import {
  getDraftById,
  getDraftVersion,
  getMatterById,
  listDraftVersions,
} from "@/lib/db/queries/matters";
import { createSupabaseServerClient } from "@/lib/db/server";
import { formatShortDate } from "@/lib/utils/dates";

export const metadata: Metadata = {
  title: "Draft",
};

function value(input: string | string[] | undefined): string | null {
  if (Array.isArray(input)) return input[0] ?? null;
  return input ?? null;
}

export default async function DraftPage({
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
  const draft = await getDraftById(supabase, context.firm.id, id);
  if (!draft) notFound();

  const requestedVersion = Number(value(query.version));
  const [version, versions, matter] = await Promise.all([
    getDraftVersion(
      supabase,
      draft.id,
      Number.isInteger(requestedVersion) && requestedVersion > 0 ? requestedVersion : undefined,
    ),
    listDraftVersions(supabase, draft.id),
    getMatterById(supabase, context.firm.id, draft.matter_id),
  ]);

  const canDelete = context.profile.role !== "pupil";

  return (
    <div className="space-y-6">
      <Link
        href={matter ? `/matters/${matter.id}` : "/drafts"}
        className="text-muted-foreground hover:text-foreground inline-flex items-center gap-1.5 text-xs transition-colors"
      >
        <ArrowLeft aria-hidden="true" className="size-3.5" />
        {matter ? matter.title : "Drafts"}
      </Link>

      <PageHeader
        title={draft.title}
        description={`${draft.doc_type.replaceAll("_", " ")} · ${matter?.client_name || "No client name"} · updated ${formatShortDate(draft.updated_at)}`}
        actions={
          <>
            <Badge variant={version?.source === "ai" ? "accent" : "outline"}>
              {version?.source === "ai" ? "AI first draft" : "Manual"}
            </Badge>
            {canDelete ? (
              <form action={deleteDraftAction.bind(null, draft.id)}>
                <SubmitButton variant="ghost" size="sm" pendingLabel="Deleting…">
                  <Trash2 aria-hidden="true" className="size-3.5" />
                  Delete
                </SubmitButton>
              </form>
            ) : null}
          </>
        }
      />

      <FlashMessage error={value(query.error)} notice={value(query.notice)} />

      {version?.source === "ai" ? (
        <div className="border-unverified-border bg-unverified-soft text-unverified rounded-md border px-4 py-2.5 text-xs leading-relaxed">
          AI-generated draft. Verify all authority placeholders before filing.
        </div>
      ) : null}

      <div className="grid gap-6 xl:grid-cols-[minmax(0,1.6fr)_minmax(17rem,0.55fr)]">
        <section className="border-border bg-card rounded-md border p-5">
          {version ? (
            <DraftEditor
              key={version.id}
              draftId={draft.id}
              defaultTitle={draft.title}
              defaultBody={version.plain_text}
              version={version.version}
            />
          ) : (
            <p className="text-muted-foreground text-sm">
              No saved version yet.
            </p>
          )}
        </section>

        <aside>
          <section className="border-border bg-card overflow-hidden rounded-md border">
            <div className="border-border flex items-center justify-between gap-3 border-b px-5 py-3.5">
              <h2 className="text-sm font-semibold tracking-[-0.01em]">Versions</h2>
              <History aria-hidden="true" className="text-muted-foreground size-4" />
            </div>
            <ul className="divide-border divide-y">
              {versions.map((record) => (
                <li
                  key={record.id}
                  className="flex items-center justify-between gap-3 px-5 py-3"
                >
                  <div className="min-w-0">
                    <p className="text-sm font-medium">v{record.version}</p>
                    <p className="text-muted-foreground text-[0.6875rem]">
                      {record.source} · {formatShortDate(record.created_at)}
                    </p>
                  </div>
                  <div className="flex items-center gap-1">
                    <Link
                      href={`/drafts/${draft.id}?version=${record.version}`}
                      className="text-muted-foreground hover:text-foreground text-xs underline-offset-4 hover:underline"
                    >
                      View
                    </Link>
                    {canDelete ? (
                      <form
                        action={restoreDraftVersionAction.bind(null, draft.id, record.id)}
                        className="ml-1"
                      >
                        <SubmitButton
                          variant="ghost"
                          size="sm"
                          pendingLabel="…"
                          title="Restore this version as a new version"
                        >
                          Restore
                        </SubmitButton>
                      </form>
                    ) : null}
                  </div>
                </li>
              ))}
            </ul>
          </section>
        </aside>
      </div>
    </div>
  );
}
