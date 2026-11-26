"use client";

import { useActionState } from "react";

import { updateFirmAction } from "@/app/(app)/settings/actions";
import { FormMessage } from "@/components/auth/form-message";
import { SubmitButton } from "@/components/common/submit-button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { EMPTY_FORM_STATE } from "@/lib/forms";

export function FirmForm({
  defaultName,
  disabled,
}: {
  defaultName: string;
  disabled: boolean;
}) {
  const [state, formAction] = useActionState(updateFirmAction, EMPTY_FORM_STATE);

  return (
    <form action={formAction} className="space-y-5">
      <FormMessage error={state.error} message={state.message} />

      <div className="space-y-2">
        <Label htmlFor="name">Firm name</Label>
        <Input
          id="name"
          name="name"
          defaultValue={defaultName}
          autoComplete="organization"
          disabled={disabled}
          required
        />
        {disabled ? (
          <p className="text-muted-foreground text-xs leading-relaxed">
            Only the firm owner can change these details.
          </p>
        ) : null}
      </div>

      {!disabled ? (
        <div className="flex justify-end">
          <SubmitButton size="sm" pendingLabel="Saving…">
            Save firm details
          </SubmitButton>
        </div>
      ) : null}
    </form>
  );
}
