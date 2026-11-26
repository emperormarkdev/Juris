"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";

import { requireSessionContext } from "@/lib/auth/guards";
import { createSupabaseServerClient } from "@/lib/db/server";
import { EMPTY_FORM_STATE, errorState, successState, type FormState } from "@/lib/forms";

const profileSchema = z.object({
  fullName: z.string().trim().min(1, "Enter your name.").max(120),
});

const firmSchema = z.object({
  name: z.string().trim().min(2, "Enter the firm name.").max(120),
});

const roleSchema = z.object({
  userId: z.string().uuid("Invalid member."),
  role: z.enum(["lawyer", "pupil"], { message: "Choose a valid role." }),
});

function firstIssue(error: z.ZodError): string {
  return error.issues[0]?.message ?? "Check the form and try again.";
}

export async function updateProfileAction(
  _previous: FormState = EMPTY_FORM_STATE,
  formData: FormData,
): Promise<FormState> {
  await requireSessionContext();

  const parsed = profileSchema.safeParse({ fullName: formData.get("fullName") });
  if (!parsed.success) return errorState(firstIssue(parsed.error));

  const supabase = await createSupabaseServerClient();
  const { error } = await supabase.rpc("update_own_profile", {
    p_full_name: parsed.data.fullName,
  });

  if (error) return errorState("We could not update your profile.");

  revalidatePath("/settings");
  revalidatePath("/", "layout");
  return successState("Profile updated.");
}

export async function updateFirmAction(
  _previous: FormState = EMPTY_FORM_STATE,
  formData: FormData,
): Promise<FormState> {
  const context = await requireSessionContext();
  if (context.profile.role !== "owner") {
    return errorState("Only the firm owner can change these details.");
  }

  const parsed = firmSchema.safeParse({ name: formData.get("name") });
  if (!parsed.success) return errorState(firstIssue(parsed.error));

  const supabase = await createSupabaseServerClient();
  const { error } = await supabase.rpc("update_firm", { p_name: parsed.data.name });

  if (error) return errorState("We could not update the firm details.");

  revalidatePath("/settings/firm");
  revalidatePath("/", "layout");
  return successState("Firm details updated.");
}

export async function updateMemberRoleAction(
  _previous: FormState = EMPTY_FORM_STATE,
  formData: FormData,
): Promise<FormState> {
  const context = await requireSessionContext();
  if (context.profile.role !== "owner") {
    return errorState("Only the firm owner can change member roles.");
  }

  const parsed = roleSchema.safeParse({
    userId: formData.get("userId"),
    role: formData.get("role"),
  });
  if (!parsed.success) return errorState(firstIssue(parsed.error));

  const supabase = await createSupabaseServerClient();
  const { error } = await supabase.rpc("set_member_role", {
    p_user_id: parsed.data.userId,
    p_role: parsed.data.role,
  });

  if (error) {
    if (error.message.includes("CANNOT_CHANGE_OWN_ROLE")) {
      return errorState("You cannot change your own role.");
    }
    if (error.message.includes("OWNERSHIP_TRANSFER_NOT_SUPPORTED")) {
      return errorState("Ownership transfer is not available in this version.");
    }
    if (error.message.includes("CANNOT_CHANGE_OWNER_ROLE")) {
      return errorState("The owner's role cannot be changed here.");
    }
    return errorState("We could not change that member's role.");
  }

  revalidatePath("/settings/members");
  return successState("Member role updated.");
}

export async function signOutFromSettingsAction(): Promise<void> {
  const supabase = await createSupabaseServerClient();
  await supabase.auth.signOut();
  redirect("/sign-in");
}
