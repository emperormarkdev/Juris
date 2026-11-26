import "server-only";

import type { SupabaseClient } from "@supabase/supabase-js";

import type {
  DeadlineRecord,
  DocumentRecord,
  DraftRecord,
  DraftVersionRecord,
  MatterAuthorityRecord,
  MatterRecord,
  NoteRecord,
  OpposingCounselData,
  SnapshotRecord,
  StrategyData,
  StrategyRecord,
  VerificationStatus,
} from "@/lib/db/types";

const MATTER_FIELDS =
  "id,firm_id,title,client_name,client_reference,matter_type,status,jurisdiction_id,state_code,side,criminal_law_regime,court_id,court_name,suit_number,brief_summary,created_by,created_at,updated_at,archived_at";
const DOCUMENT_FIELDS =
  "id,firm_id,matter_id,uploaded_by,name,storage_path,mime_type,byte_size,sha256,doc_type,status,extraction_error,page_count,extracted_at,created_at,updated_at";
const DEADLINE_FIELDS =
  "id,firm_id,matter_id,title,due_date,basis,source_document_id,source_chunk_id,confidence,status,created_by,created_at,updated_at";
const DRAFT_FIELDS =
  "id,firm_id,matter_id,template_id,title,doc_type,current_version,created_by,created_at,updated_at";

function fail(context: string, message: string): never {
  throw new Error(`Could not ${context}: ${message}`);
}

export async function getMatterById(
  supabase: SupabaseClient,
  firmId: string,
  matterId: string,
): Promise<MatterRecord | null> {
  const { data, error } = await supabase
    .from("matters")
    .select(MATTER_FIELDS)
    .eq("firm_id", firmId)
    .eq("id", matterId)
    .maybeSingle();
  if (error) fail("load matter", error.message);
  return (data as MatterRecord | null) ?? null;
}

export async function listMatterDocuments(
  supabase: SupabaseClient,
  matterId: string,
): Promise<DocumentRecord[]> {
  const { data, error } = await supabase
    .from("documents")
    .select(DOCUMENT_FIELDS)
    .eq("matter_id", matterId)
    .order("created_at", { ascending: true });
  if (error) fail("load documents", error.message);
  return (data as DocumentRecord[] | null) ?? [];
}

export async function getDocumentById(
  supabase: SupabaseClient,
  matterId: string,
  documentId: string,
): Promise<DocumentRecord | null> {
  const { data, error } = await supabase
    .from("documents")
    .select(DOCUMENT_FIELDS)
    .eq("matter_id", matterId)
    .eq("id", documentId)
    .maybeSingle();
  if (error) fail("load document", error.message);
  return (data as DocumentRecord | null) ?? null;
}

export async function getLatestSnapshot(
  supabase: SupabaseClient,
  matterId: string,
): Promise<SnapshotRecord | null> {
  const { data, error } = await supabase
    .from("snapshots")
    .select(
      "id,firm_id,matter_id,version,data,edited_paths,generation_id,model,created_by,created_at",
    )
    .eq("matter_id", matterId)
    .order("version", { ascending: false })
    .limit(1)
    .maybeSingle();
  if (error) fail("load case snapshot", error.message);
  return (data as SnapshotRecord | null) ?? null;
}

export async function getLatestStrategy(
  supabase: SupabaseClient,
  matterId: string,
): Promise<StrategyRecord | null> {
  const { data, error } = await supabase
    .from("strategies")
    .select(
      "id,firm_id,matter_id,snapshot_id,side,kind,data,generation_id,model,created_by,created_at",
    )
    .eq("matter_id", matterId)
    .eq("kind", "case")
    .order("created_at", { ascending: false })
    .limit(1)
    .maybeSingle();
  if (error) fail("load strategy", error.message);
  return (data as StrategyRecord | null) ?? null;
}

export async function getLatestOpposing(
  supabase: SupabaseClient,
  matterId: string,
): Promise<StrategyRecord | null> {
  const { data, error } = await supabase
    .from("strategies")
    .select(
      "id,firm_id,matter_id,snapshot_id,side,kind,data,generation_id,model,created_by,created_at",
    )
    .eq("matter_id", matterId)
    .eq("kind", "opposing")
    .order("created_at", { ascending: false })
    .limit(1)
    .maybeSingle();
  if (error) fail("load opposing-counsel analysis", error.message);
  return (data as StrategyRecord | null) ?? null;
}

export async function listMatterNotes(
  supabase: SupabaseClient,
  matterId: string,
): Promise<NoteRecord[]> {
  const { data, error } = await supabase
    .from("notes")
    .select("id,firm_id,matter_id,author_id,body,created_at,updated_at")
    .eq("matter_id", matterId)
    .order("created_at", { ascending: false });
  if (error) fail("load notes", error.message);
  return (data as NoteRecord[] | null) ?? [];
}

export async function listMatterDeadlines(
  supabase: SupabaseClient,
  matterId: string,
): Promise<DeadlineRecord[]> {
  const { data, error } = await supabase
    .from("deadlines")
    .select(DEADLINE_FIELDS)
    .eq("matter_id", matterId)
    .order("due_date", { ascending: true });
  if (error) fail("load deadlines", error.message);
  return (data as DeadlineRecord[] | null) ?? [];
}

export async function listFirmDeadlines(
  supabase: SupabaseClient,
  firmId: string,
): Promise<DeadlineRecord[]> {
  const { data, error } = await supabase
    .from("deadlines")
    .select(DEADLINE_FIELDS)
    .eq("firm_id", firmId)
    .order("due_date", { ascending: true });
  if (error) fail("load firm deadlines", error.message);
  return (data as DeadlineRecord[] | null) ?? [];
}

export async function listMatterDrafts(
  supabase: SupabaseClient,
  matterId: string,
): Promise<DraftRecord[]> {
  const { data, error } = await supabase
    .from("drafts")
    .select(DRAFT_FIELDS)
    .eq("matter_id", matterId)
    .order("updated_at", { ascending: false });
  if (error) fail("load drafts", error.message);
  return (data as DraftRecord[] | null) ?? [];
}

export async function listFirmDrafts(
  supabase: SupabaseClient,
  firmId: string,
): Promise<DraftRecord[]> {
  const { data, error } = await supabase
    .from("drafts")
    .select(DRAFT_FIELDS)
    .eq("firm_id", firmId)
    .order("updated_at", { ascending: false });
  if (error) fail("load firm drafts", error.message);
  return (data as DraftRecord[] | null) ?? [];
}

export async function getDraftById(
  supabase: SupabaseClient,
  firmId: string,
  draftId: string,
): Promise<DraftRecord | null> {
  const { data, error } = await supabase
    .from("drafts")
    .select(DRAFT_FIELDS)
    .eq("firm_id", firmId)
    .eq("id", draftId)
    .maybeSingle();
  if (error) fail("load draft", error.message);
  return (data as DraftRecord | null) ?? null;
}

export async function getDraftVersion(
  supabase: SupabaseClient,
  draftId: string,
  version?: number,
): Promise<DraftVersionRecord | null> {
  let query = supabase
    .from("draft_versions")
    .select(
      "id,firm_id,draft_id,version,content,plain_text,source,generation_id,created_by,created_at",
    )
    .eq("draft_id", draftId);

  if (version) query = query.eq("version", version);

  const { data, error } = await query
    .order("version", { ascending: false })
    .limit(1)
    .maybeSingle();
  if (error) fail("load draft version", error.message);
  return (data as DraftVersionRecord | null) ?? null;
}

export async function listDraftVersions(
  supabase: SupabaseClient,
  draftId: string,
): Promise<DraftVersionRecord[]> {
  const { data, error } = await supabase
    .from("draft_versions")
    .select(
      "id,firm_id,draft_id,version,content,plain_text,source,generation_id,created_by,created_at",
    )
    .eq("draft_id", draftId)
    .order("version", { ascending: false });
  if (error) fail("load draft versions", error.message);
  return (data as DraftVersionRecord[] | null) ?? [];
}

export interface MatterAuthorityWithRecord extends MatterAuthorityRecord {
  authority: {
    id: string;
    title: string;
    citation: string;
    kind: string;
    is_sample: boolean;
    source: string;
  } | null;
}

export async function listMatterAuthorities(
  supabase: SupabaseClient,
  matterId: string,
): Promise<MatterAuthorityWithRecord[]> {
  const { data, error } = await supabase
    .from("matter_authorities")
    .select(
      "id,firm_id,matter_id,authority_id,section_id,added_by,note,verification,created_at,authorities(id,title,citation,kind,is_sample,source)",
    )
    .eq("matter_id", matterId)
    .order("created_at", { ascending: true });
  if (error) fail("load matter authorities", error.message);
  return (data as unknown as MatterAuthorityWithRecord[] | null) ?? [];
}

export async function getDraftCount(supabase: SupabaseClient, firmId: string): Promise<number> {
  const { count, error } = await supabase
    .from("drafts")
    .select("id", { count: "exact", head: true })
    .eq("firm_id", firmId);
  if (error) fail("count drafts", error.message);
  return count ?? 0;
}

export async function getOpenDeadlineCount(
  supabase: SupabaseClient,
  firmId: string,
): Promise<number> {
  const { count, error } = await supabase
    .from("deadlines")
    .select("id", { count: "exact", head: true })
    .eq("firm_id", firmId)
    .eq("status", "open")
    .gte("due_date", new Date().toISOString().slice(0, 10));
  if (error) fail("count deadlines", error.message);
  return count ?? 0;
}

export async function getUsageSummary(supabase: SupabaseClient) {
  const { data, error } = await supabase.rpc("get_usage_summary");
  if (error) return [];
  return (data ?? []) as Array<{
    feature: string;
    used: number;
    limit_value: number;
  }>;
}

export function isSnapshotData(data: unknown): data is SnapshotRecord["data"] {
  return Boolean(data && typeof data === "object");
}

export function isStrategyData(data: unknown): data is StrategyData {
  return Boolean(data && typeof data === "object");
}

export function isOpposingData(data: unknown): data is OpposingCounselData {
  return Boolean(data && typeof data === "object");
}

export function verificationLabel(status: VerificationStatus): string {
  if (status === "verified") return "Verified";
  if (status === "unverified") return "Unverified";
  return "Not found";
}
