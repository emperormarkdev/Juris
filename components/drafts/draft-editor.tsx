"use client";

import { Download, Printer, Save } from "lucide-react";
import { useActionState, useEffect, useMemo, useRef, useState } from "react";

import { saveDraftVersionAction } from "@/app/(app)/drafts/actions";
import { FormMessage } from "@/components/auth/form-message";
import { SubmitButton } from "@/components/common/submit-button";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { EMPTY_FORM_STATE } from "@/lib/forms";

function countWords(text: string): number {
  const trimmed = text.trim();
  if (!trimmed) return 0;
  return trimmed.split(/\s+/).length;
}

export function DraftEditor({
  draftId,
  defaultTitle,
  defaultBody,
  version,
}: {
  draftId: string;
  defaultTitle: string;
  defaultBody: string;
  version: number;
}) {
  const [state, formAction] = useActionState(
    saveDraftVersionAction.bind(null, draftId),
    EMPTY_FORM_STATE,
  );
  const [title, setTitle] = useState(defaultTitle);
  const [body, setBody] = useState(defaultBody);
  const formRef = useRef<HTMLFormElement>(null);

  const dirty = title !== defaultTitle || body !== defaultBody;
  const wordCount = useMemo(() => countWords(body), [body]);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "s") {
        event.preventDefault();
        formRef.current?.requestSubmit();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  useEffect(() => {
    if (!dirty) return;
    const onBeforeUnload = (event: BeforeUnloadEvent) => {
      event.preventDefault();
    };
    window.addEventListener("beforeunload", onBeforeUnload);
    return () => window.removeEventListener("beforeunload", onBeforeUnload);
  }, [dirty]);

  return (
    <form ref={formRef} action={formAction} className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2 text-xs">
          <span className="border-border text-muted-foreground rounded-sm border px-2 py-0.5 tabular-nums">
            v{version}
          </span>
          <span className="text-muted-foreground tabular-nums">
            {wordCount.toLocaleString()} {wordCount === 1 ? "word" : "words"}
          </span>
          {dirty ? (
            <span className="text-unverified font-medium">Unsaved changes</span>
          ) : (
            <span className="text-muted-foreground">Saved</span>
          )}
        </div>
        <div className="flex items-center gap-2">
          <Button variant="outline" size="sm" asChild>
            <a href={`/api/drafts/${draftId}/export?format=docx`}>
              <Download aria-hidden="true" className="size-3.5" />
              DOCX
            </a>
          </Button>
          <Button variant="outline" size="sm" asChild>
            <a href={`/print/drafts/${draftId}`} target="_blank" rel="noreferrer">
              <Printer aria-hidden="true" className="size-3.5" />
              Print / PDF
            </a>
          </Button>
          <SubmitButton size="sm" pendingLabel="Saving…" title="Save new version (Ctrl+S)">
            <Save aria-hidden="true" className="size-3.5" />
            Save version
          </SubmitButton>
        </div>
      </div>

      <FormMessage error={state.error} message={state.message} />

      <div className="space-y-2">
        <Label htmlFor="title">Title</Label>
        <Input
          id="title"
          name="title"
          value={title}
          onChange={(event) => setTitle(event.target.value)}
          required
          maxLength={160}
        />
      </div>

      <div className="space-y-2">
        <Label htmlFor="body">Draft text</Label>
        <Textarea
          id="body"
          name="body"
          value={body}
          onChange={(event) => setBody(event.target.value)}
          rows={32}
          className="min-h-[32rem] text-[0.9375rem] leading-[1.75]"
          placeholder="Start writing, or generate a draft from the case snapshot."
        />
        <div className="text-muted-foreground flex flex-wrap items-center justify-between gap-2 text-xs">
          <span>Verify all [AUTHORITY REQUIRED] placeholders before filing.</span>
          <span>Ctrl+S to save</span>
        </div>
      </div>
    </form>
  );
}
