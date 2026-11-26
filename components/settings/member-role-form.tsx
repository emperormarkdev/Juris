"use client";

import { useActionState } from "react";

import { updateMemberRoleAction } from "@/app/(app)/settings/actions";
import { FormMessage } from "@/components/auth/form-message";
import { SubmitButton } from "@/components/common/submit-button";
import { Select } from "@/components/ui/select";
import { EMPTY_FORM_STATE } from "@/lib/forms";
import type { UserRole } from "@/lib/db/types";

interface MemberRoleFormProps {
  userId: string;
  role: UserRole;
  canManage: boolean;
}

export function MemberRoleForm({ userId, role, canManage }: MemberRoleFormProps) {
  const [state, formAction] = useActionState(updateMemberRoleAction, EMPTY_FORM_STATE);

  if (!canManage || role === "owner") {
    return (
      <span className="text-muted-foreground text-xs capitalize">
        {role === "pupil" ? "Pupil / Assistant" : role}
      </span>
    );
  }

  return (
    <form action={formAction} className="space-y-2">
      <input type="hidden" name="userId" value={userId} />
      <div className="flex items-center gap-2">
        <Select
          name="role"
          defaultValue={role}
          aria-label="Member role"
          className="h-9 w-[8.5rem] text-xs"
        >
          <option value="lawyer">Lawyer</option>
          <option value="pupil">Pupil / Assistant</option>
        </Select>
        <SubmitButton variant="outline" size="sm" pendingLabel="Saving…">
          Update
        </SubmitButton>
      </div>
      <FormMessage error={state.error} message={state.message} className="px-3 py-2 text-xs" />
    </form>
  );
}
