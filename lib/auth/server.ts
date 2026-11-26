import "server-only";

import type { User } from "@supabase/supabase-js";

import { createSupabaseServerClient } from "@/lib/db/server";
import { getFirmById } from "@/lib/db/queries/firms";
import type { FirmRecord, UserProfileRecord } from "@/lib/db/types";

export interface SessionContext {
  user: User;
  profile: UserProfileRecord;
  firm: FirmRecord;
}

export interface PartialSessionContext {
  user: User;
  profile: UserProfileRecord | null;
  firm: FirmRecord | null;
}

const PROFILE_FIELDS =
  "id,firm_id,email,full_name,role,status,last_seen_at,created_at,updated_at";

export async function getSessionContext(): Promise<PartialSessionContext | null> {
  const supabase = await createSupabaseServerClient();
  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();

  if (authError || !user) return null;

  const { data: profileData, error: profileError } = await supabase
    .from("users")
    .select(PROFILE_FIELDS)
    .eq("id", user.id)
    .maybeSingle();

  if (profileError) {
    throw new Error(`Could not load profile: ${profileError.message}`);
  }

  const profile = (profileData as UserProfileRecord | null) ?? null;
  const firm = profile?.firm_id != null ? await getFirmById(supabase, profile.firm_id) : null;

  return { user, profile, firm };
}

export function hasCompletedOnboarding(
  context: PartialSessionContext | null,
): context is SessionContext {
  return Boolean(context?.profile?.firm_id && context.firm);
}
