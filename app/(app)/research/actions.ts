"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";

import { requireSessionContext } from "@/lib/auth/guards";
import { getMatterById } from "@/lib/db/queries/matters";
import { createSupabaseServerClient } from "@/lib/db/server";
import { createDatabaseLegalDataProvider } from "@/lib/legal-data/database-provider";
import { getDefaultPack } from "@/lib/packs/registry";

export async function attachAuthorityAction(
  matterId: string,
  authorityId: string,
  formData: FormData,
): Promise<void> {
  void formData;
  const context = await requireSessionContext();
  const supabase = await createSupabaseServerClient();
  const matter = await getMatterById(supabase, context.firm.id, matterId);
  if (!matter) redirect("/research?error=Matter%20not%20found");

  const pack = getDefaultPack();
  const provider = createDatabaseLegalDataProvider(supabase, pack.manifest.code);
  const authority = await provider.getAuthority(authorityId);
  if (!authority) {
    redirect(
      `/research?matter=${matterId}&error=Authority%20not%20found%20in%20this%20jurisdiction`,
    );
  }

  const note =
    String(formData.get("note") ?? "")
      .trim()
      .slice(0, 1000) || null;
  const { error } = await supabase.from("matter_authorities").insert({
    firm_id: context.firm.id,
    matter_id: matterId,
    authority_id: authority.id,
    added_by: context.profile.id,
    note,
    verification: authority.isSample ? "unverified" : "verified",
  });

  if (error) {
    redirect(`/research?matter=${matterId}&error=${encodeURIComponent(error.message)}`);
  }

  revalidatePath(`/matters/${matterId}`);
  redirect(`/matters/${matterId}?notice=Authority%20attached%20for%20review`);
}

export async function removeAuthorityAction(
  matterId: string,
  entryId: string,
  formData: FormData,
): Promise<void> {
  void formData;
  await requireSessionContext();
  const supabase = await createSupabaseServerClient();
  const { error } = await supabase
    .from("matter_authorities")
    .delete()
    .eq("id", entryId)
    .eq("matter_id", matterId);
  if (error) {
    redirect(`/matters/${matterId}?error=${encodeURIComponent(error.message)}`);
  }
  revalidatePath(`/matters/${matterId}`);
  redirect(`/matters/${matterId}?notice=Authority%20removed`);
}
