export type UserRole = "owner" | "lawyer" | "pupil";
export type UserStatus = "invited" | "active" | "deactivated";

export type MatterType = "criminal" | "civil" | "commercial" | "land" | "family" | "other";
export type MatterSide = "defend" | "prosecute" | "claimant" | "respondent";
export type MatterStatus = "draft" | "active" | "archived";

export interface FirmRecord {
  id: string;
  name: string;
  slug: string;
  plan: "trial" | "solo" | "firm";
  settings: Record<string, unknown>;
  created_by: string | null;
  created_at: string;
  updated_at: string;
}

export interface UserProfileRecord {
  id: string;
  firm_id: string | null;
  email: string;
  full_name: string;
  role: UserRole;
  status: UserStatus;
  last_seen_at: string | null;
  created_at: string;
  updated_at: string;
}

export interface MatterRecord {
  id: string;
  firm_id: string;
  title: string;
  client_name: string;
  matter_type: MatterType;
  status: MatterStatus;
  jurisdiction_id: string;
  state_code: string;
  side: MatterSide;
  criminal_law_regime: "criminal_code" | "penal_code" | "other_state_code" | "not_applicable";
  court_id: string | null;
  court_name: string | null;
  suit_number: string | null;
  brief_summary: string | null;
  created_by: string | null;
  created_at: string;
  updated_at: string;
  archived_at: string | null;
}

export interface AuthorityCounts {
  matters: number;
  activeMatters: number;
}

export type DocumentStatus = "uploading" | "extracting" | "ready" | "failed";
export type DocumentDocType = "brief" | "pleading" | "evidence" | "correspondence" | "other";
export type DeadlineStatus = "open" | "done" | "missed";
export type ConfidenceLabel = "strong" | "moderate" | "weak";
export type VerificationStatus = "verified" | "unverified" | "not_found";
export type DraftSource = "ai" | "manual";

export interface DocumentRecord {
  id: string;
  firm_id: string;
  matter_id: string;
  uploaded_by: string | null;
  name: string;
  storage_path: string;
  mime_type: string;
  byte_size: number;
  sha256: string | null;
  doc_type: DocumentDocType;
  status: DocumentStatus;
  extraction_error: string | null;
  page_count: number | null;
  extracted_at: string | null;
  created_at: string;
  updated_at: string;
}

export interface SnapshotData {
  caseSummary: string;
  proceduralPosture: string;
  parties: Array<{ name: string; role: string }>;
  keyFacts: Array<{ fact: string; sourceDocumentId: string | null }>;
  issues: Array<{ issue: string; whyItMatters: string }>;
  missingInformation: string[];
}

export interface SnapshotRecord {
  id: string;
  firm_id: string;
  matter_id: string;
  version: number;
  data: SnapshotData;
  edited_paths: string[];
  generation_id: string | null;
  model: string | null;
  created_by: string | null;
  created_at: string;
}

export interface StrategyData {
  caseTheory: string;
  keyStrengths: string[];
  keyRisks: string[];
  recommendedActions: string[];
  researchTasks: string[];
  settlementConsiderations: string[];
}

export interface StrategyRecord {
  id: string;
  firm_id: string;
  matter_id: string;
  snapshot_id: string | null;
  side: MatterSide;
  kind: "case" | "opposing";
  data: StrategyData | OpposingCounselData;
  generation_id: string | null;
  model: string | null;
  created_by: string | null;
  created_at: string;
}

export interface OpposingCounselData {
  arguments: Array<{ argument: string; response: string }>;
  evidenceGaps: string[];
  questionsForClient: string[];
}

export interface NoteRecord {
  id: string;
  firm_id: string;
  matter_id: string;
  author_id: string | null;
  body: string;
  created_at: string;
  updated_at: string;
}

export interface DeadlineRecord {
  id: string;
  firm_id: string;
  matter_id: string;
  title: string;
  due_date: string;
  basis: string | null;
  source_document_id: string | null;
  source_chunk_id: string | null;
  confidence: ConfidenceLabel;
  status: DeadlineStatus;
  created_by: string | null;
  created_at: string;
  updated_at: string;
}

export interface DraftContent {
  body: string;
}

export interface DraftRecord {
  id: string;
  firm_id: string;
  matter_id: string;
  template_id: string | null;
  title: string;
  doc_type: string;
  current_version: number;
  created_by: string | null;
  created_at: string;
  updated_at: string;
}

export interface DraftVersionRecord {
  id: string;
  firm_id: string;
  draft_id: string;
  version: number;
  content: DraftContent;
  plain_text: string;
  source: DraftSource;
  generation_id: string | null;
  created_by: string | null;
  created_at: string;
}

export interface MatterAuthorityRecord {
  id: string;
  firm_id: string;
  matter_id: string;
  authority_id: string;
  section_id: string | null;
  added_by: string | null;
  note: string | null;
  verification: VerificationStatus;
  created_at: string;
}

export interface AiUsageRow {
  feature:
    | "snapshot"
    | "strategy"
    | "draft"
    | "citation_check"
    | "opposing_counsel"
    | "deadline_extract";
  used: number;
  limit_value: number;
}
