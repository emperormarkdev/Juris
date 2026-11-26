"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";

import { requireSessionContext } from "@/lib/auth/guards";
import { getDraftById, getDraftVersion } from "@/lib/db/queries/matters";
import { createSupabaseServerClient } from "@/lib/db/server";
import type { FormState } from "@/lib/forms";

const saveSchema = z.object({
  title: z.string().trim().min(1, "Give the draft a title").max(160),
  body: z.string().max(600_000, "This draft is too large"),
});

export async function saveDraftVersionAction(
  draftId: string,
  _previous: FormState,
  formData: FormData,
): Promise<FormState> {
  const context = await requireSessionContext();
  const parsed = saveSchema.safeParse({
    title: formData.get("title"),
    body: formData.get("body"),
  });
  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Check the draft.", message: null };
  }

  const supabase = await createSupabaseServerClient();
  const draft = await getDraftById(supabase, context.firm.id, draftId);
  if (!draft) return { error: "Draft not found.", message: null };

  const latest = await getDraftVersion(supabase, draftId);
  const nextVersion = (latest?.version ?? 0) + 1;

  const versionInsert = await supabase.from("draft_versions").insert({
    firm_id: context.firm.id,
    draft_id: draftId,
    version: nextVersion,
    content: { body: parsed.data.body },
    plain_text: parsed.data.body,
    source: "manual",
    created_by: context.profile.id,
  });
  if (versionInsert.error) return { error: versionInsert.error.message, message: null };

  const update = await supabase
    .from("drafts")
    .update({ title: parsed.data.title, current_version: nextVersion })
    .eq("id", draftId)
    .eq("firm_id", context.firm.id);
  if (update.error) return { error: update.error.message, message: null };

  revalidatePath(`/drafts/${draftId}`);
  revalidatePath("/drafts");
  return { error: null, message: `Saved version ${nextVersion}.` };
}

export async function deleteDraftAction(draftId: string, formData: FormData): Promise<void> {
  void formData;
  const context = await requireSessionContext();
  if (context.profile.role === "pupil") {
    redirect(`/drafts/${draftId}?error=Your%20role%20cannot%20delete%20a%20draft`);
  }
  const supabase = await createSupabaseServerClient();
  const { error } = await supabase
    .from("drafts")
    .delete()
    .eq("id", draftId)
    .eq("firm_id", context.firm.id);
  if (error) redirect(`/drafts/${draftId}?error=${encodeURIComponent(error.message)}`);
  revalidatePath("/drafts");
  redirect("/drafts");
}

export async function restoreDraftVersionAction(
  draftId: string,
  versionId: string,
  formData: FormData,
): Promise<void> {
  void formData;
  const context = await requireSessionContext();
  const supabase = await createSupabaseServerClient();
  const draft = await getDraftById(supabase, context.firm.id, draftId);
  if (!draft) redirect("/drafts");

  const { data: oldVersion } = await supabase
    .from("draft_versions")
    .select("plain_text")
    .eq("id", versionId)
    .eq("draft_id", draftId)
    .maybeSingle();
  if (!oldVersion) {
    redirect(`/drafts/${draftId}?error=Version%20not%20found`);
  }

  const latest = await getDraftVersion(supabase, draftId);
  const nextVersion = (latest?.version ?? 0) + 1;
  const insert = await supabase.from("draft_versions").insert({
    firm_id: context.firm.id,
    draft_id: draftId,
    version: nextVersion,
    content: { body: oldVersion.plain_text as string },
    plain_text: oldVersion.plain_text as string,
    source: "manual",
    created_by: context.profile.id,
  });
  if (insert.error) {
    redirect(`/drafts/${draftId}?error=${encodeURIComponent(insert.error.message)}`);
  }
  await supabase
    .from("drafts")
    .update({ current_version: nextVersion })
    .eq("id", draftId)
    .eq("firm_id", context.firm.id);

  revalidatePath(`/drafts/${draftId}`);
  redirect(`/drafts/${draftId}?notice=Version%20restored%20as%20v${nextVersion}`);
}
