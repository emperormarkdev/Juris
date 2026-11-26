import { Trash2 } from "lucide-react";

import { addNoteAction, deleteNoteAction } from "@/app/(app)/matters/actions";
import { SubmitButton } from "@/components/common/submit-button";
import type { NoteRecord } from "@/lib/db/types";
import { formatShortDate } from "@/lib/utils/dates";
import { initials } from "@/lib/utils/text";

export function NotesPanel({
  matterId,
  notes,
  authorNames,
  currentUserId,
  isOwner,
}: {
  matterId: string;
  notes: NoteRecord[];
  authorNames: Map<string, string>;
  currentUserId: string;
  isOwner: boolean;
}) {
  return (
    <section className="border-border bg-card overflow-hidden rounded-md border">
      <div className="border-border flex items-center justify-between gap-3 border-b px-5 py-3.5">
        <h2 className="text-sm font-semibold tracking-[-0.01em]">Notes</h2>
        <span className="text-muted-foreground text-xs tabular-nums">{notes.length}</span>
      </div>

      <ul className="divide-border divide-y">
        {notes.map((note) => {
          const author = note.author_id
            ? (authorNames.get(note.author_id) ?? "Firm member")
            : "Firm member";
          return (
            <li key={note.id} className="px-5 py-3.5">
              <div className="flex items-start justify-between gap-3">
                <div className="flex min-w-0 items-start gap-2.5">
                  <span className="border-border bg-secondary/70 flex size-7 shrink-0 items-center justify-center rounded-full border text-[0.625rem] font-medium">
                    {initials(author)}
                  </span>
                  <div className="min-w-0">
                    <p className="text-xs font-medium">{author}</p>
                    <p className="text-muted-foreground mt-0.5 text-[0.6875rem]">
                      {formatShortDate(note.created_at)}
                    </p>
                  </div>
                </div>
                {note.author_id === currentUserId || isOwner ? (
                  <form action={deleteNoteAction.bind(null, matterId, note.id)}>
                    <SubmitButton
                      variant="ghost"
                      size="icon-sm"
                      aria-label="Delete note"
                      title="Delete note"
                    >
                      <Trash2 aria-hidden="true" className="size-3.5" />
                    </SubmitButton>
                  </form>
                ) : null}
              </div>
              <p className="mt-2 text-sm leading-relaxed whitespace-pre-wrap">{note.body}</p>
            </li>
          );
        })}
        {notes.length === 0 ? (
          <li className="text-muted-foreground px-5 py-6 text-sm">No notes yet.</li>
        ) : null}
      </ul>

      <form action={addNoteAction.bind(null, matterId)} className="border-border border-t p-4">
        <label htmlFor="note-body" className="sr-only">
          New note
        </label>
        <textarea
          id="note-body"
          name="body"
          rows={3}
          required
          maxLength={50_000}
          placeholder="Record an instruction, a call, or a working thought…"
          className="border-input bg-background focus-visible:border-foreground focus-visible:ring-ring/20 w-full resize-y rounded-md border px-3 py-2 text-sm focus-visible:ring-2 focus-visible:outline-none"
        />
        <div className="mt-2 flex justify-end">
          <SubmitButton size="sm" variant="outline" pendingLabel="Saving…">
            Add note
          </SubmitButton>
        </div>
      </form>
    </section>
  );
}
