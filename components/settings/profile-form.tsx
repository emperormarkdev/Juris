"use client";

import { useActionState } from "react";

import { updateProfileAction } from "@/app/(app)/settings/actions";
import { FormMessage } from "@/components/auth/form-message";
import { SubmitButton } from "@/components/common/submit-button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { EMPTY_FORM_STATE } from "@/lib/forms";

export function ProfileForm({ defaultName }: { defaultName: string }) {
  const [state, formAction] = useActionState(updateProfileAction, EMPTY_FORM_STATE);

  return (
    <form action={formAction} className="space-y-5">
      <FormMessage error={state.error} message={state.message} />

      <div className="space-y-2">
        <Label htmlFor="fullName">Full name</Label>
        <Input
          id="fullName"
          name="fullName"
          defaultValue={defaultName}
          autoComplete="name"
          required
        />
      </div>

      <div className="flex justify-end">
        <SubmitButton size="sm" pendingLabel="Saving…">
          Save profile
        </SubmitButton>
      </div>
    </form>
  );
}
