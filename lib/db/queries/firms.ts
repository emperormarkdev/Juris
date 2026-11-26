import "server-only";

import type { SupabaseClient } from "@supabase/supabase-js";

import type { FirmRecord, MatterRecord, UserProfileRecord } from "@/lib/db/types";

const FIRM_FIELDS = "id,name,slug,plan,settings,created_by,created_at,updated_at";
const MEMBER_FIELDS =
  "id,firm_id,email,full_name,role,status,last_seen_at,created_at,updated_at";

export async function getFirmById(
  supabase: SupabaseClient,
  firmId: string,
): Promise<FirmRecord | null> {
  const { data, error } = await supabase
    .from("firms")
    .select(FIRM_FIELDS)
    .eq("id", firmId)
    .maybeSingle();

  if (error) throw new Error(`Could not load firm: ${error.message}`);
  return (data as FirmRecord | null) ?? null;
}

export async function listFirmMembers(
  supabase: SupabaseClient,
  firmId: string,
): Promise<UserProfileRecord[]> {
  const { data, error } = await supabase
    .from("users")
    .select(MEMBER_FIELDS)
    .eq("firm_id", firmId)
    .order("created_at", { ascending: true });

  if (error) throw new Error(`Could not load firm members: ${error.message}`);
  return (data as UserProfileRecord[] | null) ?? [];
}

export async function getRecentMatters(
  supabase: SupabaseClient,
  firmId: string,
  limit = 5,
): Promise<MatterRecord[]> {
  const { data, error } = await supabase
    .from("matters")
    .select(
      "id,firm_id,title,client_name,matter_type,status,jurisdiction_id,state_code,side,criminal_law_regime,court_id,court_name,suit_number,brief_summary,created_by,created_at,updated_at,archived_at",
    )
    .eq("firm_id", firmId)
    .neq("status", "archived")
    .order("updated_at", { ascending: false })
    .limit(limit);

  if (error) throw new Error(`Could not load matters: ${error.message}`);
  return (data as MatterRecord[] | null) ?? [];
}

export async function getMatterCounts(
  supabase: SupabaseClient,
  firmId: string,
): Promise<{ matters: number; activeMatters: number }> {
  const { count: total, error: totalError } = await supabase
    .from("matters")
    .select("id", { count: "exact", head: true })
    .eq("firm_id", firmId)
    .neq("status", "archived");

  if (totalError) throw new Error(`Could not count matters: ${totalError.message}`);

  const { count: active, error: activeError } = await supabase
    .from("matters")
    .select("id", { count: "exact", head: true })
    .eq("firm_id", firmId)
    .eq("status", "active");

  if (activeError) throw new Error(`Could not count active matters: ${activeError.message}`);

  return { matters: total ?? 0, activeMatters: active ?? 0 };
}
