"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";

import { getSessionContext } from "@/lib/auth/server";
import { createSupabaseServerClient } from "@/lib/db/server";
import { EMPTY_FORM_STATE, errorState, type FormState } from "@/lib/forms";
import { slugify } from "@/lib/utils/text";

const firmSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, "Enter your firm's name.")
    .max(120, "Keep the firm name under 120 characters."),
});

export async function createFirmAction(
  _previous: FormState = EMPTY_FORM_STATE,
  formData: FormData,
): Promise<FormState> {
  const context = await getSessionContext();
  if (!context) redirect("/sign-in");

  if (context.profile?.firm_id) redirect("/dashboard");

  const parsed = firmSchema.safeParse({ name: formData.get("name") });
  if (!parsed.success) {
    return errorState(parsed.error.issues[0]?.message ?? "Enter a valid firm name.");
  }

  const baseSlug = slugify(parsed.data.name) || "firm";
  const slug = `${baseSlug.slice(0, 40)}-${crypto.randomUUID().slice(0, 6)}`;

  const supabase = await createSupabaseServerClient();
  const { error } = await supabase.rpc("create_firm_for_user", {
    p_name: parsed.data.name,
    p_slug: slug,
  });

  if (error) {
    if (error.message.includes("ALREADY_IN_FIRM")) redirect("/dashboard");
    if (error.code === "23505") {
      return errorState("A workspace with a similar name already exists. Try a variation.");
    }
    if (error.message.includes("PROFILE_NOT_FOUND")) {
      return errorState(
        "Your profile was not created. Confirm your email, sign out and sign in again.",
      );
    }
    return errorState("We could not create the workspace. Please try again.");
  }

  revalidatePath("/", "layout");
  redirect("/dashboard");
}
