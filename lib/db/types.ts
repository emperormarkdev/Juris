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
