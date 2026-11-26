import { FilePenLine } from "lucide-react";
import Link from "next/link";

import { createDraftAction } from "@/app/(app)/matters/actions";
import { SubmitButton } from "@/components/common/submit-button";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import type { DraftRecord } from "@/lib/db/types";
import { formatShortDate } from "@/lib/utils/dates";

export function DraftsPanel({
  matterId,
  drafts,
  canWrite,
  aiConfigured,
  hasSnapshot,
}: {
  matterId: string;
  drafts: DraftRecord[];
  canWrite: boolean;
  aiConfigured: boolean;
  hasSnapshot: boolean;
}) {
  return (
    <section className="border-border bg-card overflow-hidden rounded-md border">
      <div className="border-border flex items-center justify-between gap-3 border-b px-5 py-3.5">
        <h2 className="text-sm font-semibold tracking-[-0.01em]">Drafts</h2>
        <span className="text-muted-foreground text-xs tabular-nums">{drafts.length}</span>
      </div>

      <ul className="divide-border divide-y">
        {drafts.map((draft) => (
          <li key={draft.id}>
            <Link
              href={`/drafts/${draft.id}`}
              className="hover:bg-secondary/40 flex items-center justify-between gap-3 px-5 py-3.5 transition-colors"
            >
              <div className="min-w-0">
                <p className="truncate text-sm font-medium">{draft.title}</p>
                <p className="text-muted-foreground mt-0.5 text-xs">
                  {draft.doc_type.replaceAll("_", " ")} · v{draft.current_version} ·{" "}
                  {formatShortDate(draft.updated_at)}
                </p>
              </div>
              <FilePenLine
                aria-hidden="true"
                className="text-muted-foreground size-4 shrink-0"
              />
            </Link>
          </li>
        ))}
        {drafts.length === 0 ? (
          <li className="text-muted-foreground px-5 py-5 text-sm">No drafts yet.</li>
        ) : null}
      </ul>

      {canWrite ? (
        <div className="border-border bg-secondary/20 grid gap-4 border-t px-5 py-4 lg:grid-cols-2">
          <form action={createDraftAction.bind(null, matterId, false)} className="space-y-2">
            <p className="text-xs font-medium">Blank draft</p>
            <Input name="title" placeholder="Title (optional)" maxLength={160} />
            <input type="hidden" name="doc_type" value="other" />
            <SubmitButton size="sm" variant="outline" pendingLabel="Creating…">
              Create blank
            </SubmitButton>
          </form>

          <form action={createDraftAction.bind(null, matterId, true)} className="space-y-2">
            <p className="text-xs font-medium">Generate from snapshot</p>
            <Select name="doc_type" defaultValue="statement_of_claim" aria-label="Draft type">
              <option value="statement_of_claim">Statement of claim</option>
              <option value="statement_of_defence">Statement of defence</option>
              <option value="written_address">Written address</option>
              <option value="motion">Motion</option>
              <option value="affidavit">Affidavit</option>
              <option value="legal_opinion">Legal opinion</option>
              <option value="other">Other</option>
            </Select>
            <SubmitButton
              size="sm"
              pendingLabel="Drafting…"
              disabled={!aiConfigured || !hasSnapshot}
              title={
                !hasSnapshot
                  ? "Generate a case snapshot first"
                  : !aiConfigured
                    ? "Configure ANTHROPIC_API_KEY to enable drafting"
                    : undefined
              }
            >
              Generate draft
            </SubmitButton>
          </form>
        </div>
      ) : null}
    </section>
  );
}
