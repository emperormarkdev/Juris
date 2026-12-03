import { ChevronDown, FilePenLine } from "lucide-react";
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
        <div className="border-border bg-secondary/20 space-y-4 border-t px-5 py-4">
          <form action={createDraftAction.bind(null, matterId, true)} className="space-y-2.5">
            <p className="text-xs font-medium">Generate draft from case snapshot</p>
            <div className="flex flex-col gap-2.5 sm:flex-row">
              <div className="flex-1">
                <Select name="doc_type" defaultValue="statement_of_claim" aria-label="Draft type">
                  <option value="statement_of_claim">Statement of claim</option>
                  <option value="statement_of_defence">Statement of defence</option>
                  <option value="written_address">Written address</option>
                  <option value="motion">Motion</option>
                  <option value="affidavit">Affidavit</option>
                  <option value="legal_opinion">Legal opinion</option>
                  <option value="other">Other</option>
                </Select>
              </div>
              <SubmitButton
                size="sm"
                className="h-10 shrink-0"
                pendingLabel="Drafting…"
                disabled={!aiConfigured || !hasSnapshot}
                title={
                  !hasSnapshot
                    ? "Generate a case snapshot in the Analysis tab first"
                    : !aiConfigured
                      ? "Configure your AI API key to enable drafting"
                      : undefined
                }
              >
                Generate draft
              </SubmitButton>
            </div>
            {!hasSnapshot ? (
              <p className="text-muted-foreground text-xs">
                Generate a case snapshot in{" "}
                <Link
                  href={`/matters/${matterId}?tab=analysis`}
                  className="text-foreground underline underline-offset-4"
                >
                  Analysis
                </Link>{" "}
                first to unlock AI drafting.
              </p>
            ) : null}
          </form>

          <details className="border-border group border-t pt-3">
            <summary className="text-muted-foreground hover:text-foreground flex cursor-pointer list-none items-center justify-between text-xs font-medium transition-colors">
              <span>Or start a blank draft</span>
              <ChevronDown
                aria-hidden="true"
                className="size-3.5 transition-transform group-open:rotate-180"
              />
            </summary>
            <form
              action={createDraftAction.bind(null, matterId, false)}
              className="mt-3 flex flex-col gap-2.5 sm:flex-row"
            >
              <Input name="title" placeholder="Draft title (optional)" maxLength={160} />
              <input type="hidden" name="doc_type" value="other" />
              <SubmitButton
                size="sm"
                variant="outline"
                className="h-10 shrink-0"
                pendingLabel="Creating…"
              >
                Create blank
              </SubmitButton>
            </form>
          </details>
        </div>
      ) : null}
    </section>
  );
}
