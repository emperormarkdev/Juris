export type AuthorityKind = "statute" | "case" | "rule" | "regulation";
export type AuthorityScope = "domestic" | "foreign_persuasive";
export type VerificationStatus = "verified" | "unverified" | "not_found";
export type ConfidenceLabel = "strong" | "moderate" | "weak";
export type AuthoritySource = "sample" | "licensed" | "scraped";

export interface AuthorityRecord {
  id: string;
  jurisdictionCode: string;
  packVersion: string;
  scope: AuthorityScope;
  kind: AuthorityKind;
  title: string;
  citation: string;
  normalizedCitation: string;
  courtId: string | null;
  courtName: string | null;
  courtRank: number | null;
  bindingLabel: string | null;
  year: number | null;
  isSample: boolean;
  source: AuthoritySource;
  metadata?: Record<string, unknown>;
}

export interface AuthoritySectionRecord {
  id: string;
  authorityId: string;
  sectionNumber: string;
  heading: string | null;
  body: string;
}

export interface AuthorityQuery {
  text: string;
  kinds?: AuthorityKind[];
  scope?: AuthorityScope;
  courtIds?: string[];
  limit?: number;
  mode?: "hybrid" | "semantic" | "keyword";
}

export interface AuthorityHit {
  authority: AuthorityRecord;
  section?: AuthoritySectionRecord;
  score: number;
  snippet: string;
  whyRelevant: string;
  matchedVia: "semantic" | "keyword" | "citation";
}

export interface CitationContext {
  matterId?: string;
  courtId?: string | null;
  asAt?: string;
}

export interface ParsedCitation {
  format: string;
  volume?: string;
  year?: number;
  page?: string;
  reportSeries?: string;
  courtCode?: string;
  parties?: string;
}

export interface CitationVerification {
  input: string;
  parsed: ParsedCitation | null;
  status: VerificationStatus;
  matchedAuthorityId: string | null;
  matchedSectionId: string | null;
  matchConfidence: number;
  reason: string;
  candidates: Array<{
    authorityId: string;
    citation: string;
    title: string;
    status: VerificationStatus;
  }>;
}

export interface ReadingQuery {
  text: string;
  topics?: string[];
  kinds?: Array<"book" | "journal" | "commentary">;
  limit?: number;
}

export interface ReadingRecord {
  id: string;
  jurisdictionCode: string;
  title: string;
  author: string;
  kind: "book" | "journal" | "commentary";
  year: number | null;
  publisher: string | null;
  topics: string[];
  relevanceNote: string;
  isSample: boolean;
  source: AuthoritySource;
}

export interface ReadingHit {
  id: string;
  title: string;
  author: string;
  kind: "book" | "journal" | "commentary";
  year: number | null;
  publisher: string | null;
  relevanceNote: string;
  isSample: boolean;
  score: number;
}

export interface LegalDataProvider {
  readonly jurisdictionCode: string;
  readonly packVersion: string;
  searchAuthorities(query: AuthorityQuery): Promise<AuthorityHit[]>;
  getAuthority(authorityId: string): Promise<AuthorityRecord | null>;
  getAuthoritySection(sectionId: string): Promise<AuthoritySectionRecord | null>;
  verifyCitation(citation: string, context?: CitationContext): Promise<CitationVerification>;
  searchReadings(query: ReadingQuery): Promise<ReadingHit[]>;
}
