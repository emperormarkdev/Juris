"use client";

import { Download, Printer, Save } from "lucide-react";
import { useActionState } from "react";

import { saveDraftVersionAction } from "@/app/(app)/drafts/actions";
import { FormMessage } from "@/components/auth/form-message";
import { SubmitButton } from "@/components/common/submit-button";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { EMPTY_FORM_STATE } from "@/lib/forms";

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

  return (
    <form action={formAction} className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <span className="border-border text-muted-foreground rounded-sm border px-2 py-0.5 text-[0.6875rem]">
            Working version {version}
          </span>
          <span className="text-muted-foreground text-[0.6875rem]">
            Saving creates a new version
          </span>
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
          <SubmitButton size="sm" pendingLabel="Saving…">
            <Save aria-hidden="true" className="size-3.5" />
            Save version
          </SubmitButton>
        </div>
      </div>

      <FormMessage error={state.error} message={state.message} />

      <div className="space-y-2">
        <Label htmlFor="title">Title</Label>
        <Input id="title" name="title" defaultValue={defaultTitle} required maxLength={160} />
      </div>

      <div className="space-y-2">
        <Label htmlFor="body">Draft text</Label>
        <Textarea
          id="body"
          name="body"
          defaultValue={defaultBody}
          rows={34}
          className="min-h-[34rem] text-[0.9375rem] leading-[1.75]"
          placeholder="Start writing, or generate a draft from the case snapshot."
        />
        <p className="text-muted-foreground text-xs">
          Verify all [AUTHORITY REQUIRED] placeholders before filing.
        </p>
      </div>
    </form>
  );
}
