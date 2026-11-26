"use client";

import { useActionState } from "react";

import { createFirmAction } from "@/app/(onboarding)/actions";
import { FormMessage } from "@/components/auth/form-message";
import { SubmitButton } from "@/components/common/submit-button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { EMPTY_FORM_STATE } from "@/lib/forms";

export function CreateFirmForm() {
  const [state, formAction] = useActionState(createFirmAction, EMPTY_FORM_STATE);

  return (
    <form action={formAction} className="space-y-5">
      <FormMessage error={state.error} message={state.message} />

      <div className="space-y-2">
        <Label htmlFor="name">Firm or chambers name</Label>
        <Input
          id="name"
          name="name"
          autoComplete="organization"
          placeholder="Okafor & Co."
          required
        />
        <p className="text-muted-foreground text-xs leading-relaxed">
          This is your private workspace. Everyone you add later will see only this firm's
          matters.
        </p>
      </div>

      <SubmitButton className="w-full" size="lg" pendingLabel="Creating workspace…">
        Create workspace
      </SubmitButton>
    </form>
  );
}
