import "server-only";

import type { SupabaseClient } from "@supabase/supabase-js";

import type {
  AuthorityHit,
  AuthorityQuery,
  AuthorityRecord,
  AuthoritySectionRecord,
  CitationContext,
  CitationVerification,
  LegalDataProvider,
  ReadingHit,
  ReadingQuery,
  ReadingRecord,
} from "@/lib/legal-data/types";
import { getPack } from "@/lib/packs/registry";

interface AuthorityRow {
  id: string;
  pack_version: string;
  scope: "domestic" | "foreign_persuasive";
  source: "sample" | "licensed" | "scraped";
  kind: "statute" | "case" | "rule" | "regulation";
  title: string;
  citation: string;
  normalized_citation: string;
  court_id: string | null;
  court_name: string | null;
  year: number | null;
  is_sample: boolean;
  metadata: Record<string, unknown>;
}

interface ReadingRow {
  id: string;
  title: string;
  author: string;
  kind: "book" | "journal" | "commentary";
  year: number | null;
  publisher: string | null;
  topics: string[];
  relevance_note: string;
  source: "sample" | "licensed" | "scraped";
  is_sample: boolean;
}

function normalise(value: string): string {
  return value
    .toLowerCase()
    .replace(/\s+/g, " ")
    .replace(/[.,;:()[\]'"]/g, "")
    .trim();
}

function clampLimit(value: number | undefined, fallback = 20): number {
  if (!Number.isFinite(value) || value === undefined) return fallback;
  return Math.min(Math.max(Math.trunc(value), 1), 50);
}

function searchTerm(value: string): string {
  return value
    .replace(/[%_,()]/g, " ")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, 80);
}

export class DatabaseLegalDataProvider implements LegalDataProvider {
  readonly jurisdictionCode: string;
  readonly packVersion: string;
  private readonly supabase: SupabaseClient;
  private jurisdictionId: string | null = null;

  constructor(supabase: SupabaseClient, jurisdictionCode: string) {
    const pack = getPack(jurisdictionCode);
    this.supabase = supabase;
    this.jurisdictionCode = pack.manifest.code;
    this.packVersion = pack.manifest.version;
  }

  private async getJurisdictionId(): Promise<string | null> {
    if (this.jurisdictionId) return this.jurisdictionId;
    const { data } = await this.supabase
      .from("jurisdictions")
      .select("id")
      .eq("code", this.jurisdictionCode)
      .maybeSingle();
    this.jurisdictionId = (data?.id as string | undefined) ?? null;
    return this.jurisdictionId;
  }

  private toRecord(row: AuthorityRow): AuthorityRecord {
    const pack = getPack(this.jurisdictionCode);
    const court = pack.courts.find((item) => item.id === row.court_id) ?? null;
    return {
      id: row.id,
      jurisdictionCode: this.jurisdictionCode,
      packVersion: row.pack_version,
      scope: row.scope,
      kind: row.kind,
      title: row.title,
      citation: row.citation,
      normalizedCitation: row.normalized_citation,
      courtId: row.court_id,
      courtName: row.court_name ?? court?.name ?? null,
      courtRank: court?.rank ?? null,
      bindingLabel: court?.bindingLabel ?? null,
      year: row.year,
      isSample: row.is_sample,
      source: row.source,
      metadata: row.metadata,
    };
  }

  async searchAuthorities(query: AuthorityQuery): Promise<AuthorityHit[]> {
    const term = searchTerm(query.text);
    const jurisdictionId = await this.getJurisdictionId();
    if (!term || !jurisdictionId) return [];

    let request = this.supabase
      .from("authorities")
      .select(
        "id,pack_version,scope,source,kind,title,citation,normalized_citation,court_id,court_name,year,is_sample,metadata",
      )
      .eq("jurisdiction_id", jurisdictionId)
      .eq("scope", query.scope ?? "domestic")
      .or(`title.ilike.%${term}%,citation.ilike.%${term}%,normalized_citation.ilike.%${term}%`)
      .limit(clampLimit(query.limit));

    if (query.kinds?.length) request = request.in("kind", query.kinds);
    if (query.courtIds?.length) request = request.in("court_id", query.courtIds);

    const { data, error } = await request;
    if (error) throw new Error(`Authority search failed: ${error.message}`);

    return ((data ?? []) as AuthorityRow[]).map((row) => ({
      authority: this.toRecord(row),
      score: 0.7,
      snippet: `${row.title} — ${row.citation}`,
      whyRelevant: "Keyword match in the active jurisdiction pack.",
      matchedVia: "keyword",
    }));
  }

  async getAuthority(authorityId: string): Promise<AuthorityRecord | null> {
    const jurisdictionId = await this.getJurisdictionId();
    if (!jurisdictionId) return null;
    const { data, error } = await this.supabase
      .from("authorities")
      .select(
        "id,pack_version,scope,source,kind,title,citation,normalized_citation,court_id,court_name,year,is_sample,metadata",
      )
      .eq("id", authorityId)
      .eq("jurisdiction_id", jurisdictionId)
      .maybeSingle();
    if (error) throw new Error(`Authority lookup failed: ${error.message}`);
    return data ? this.toRecord(data as AuthorityRow) : null;
  }

  async getAuthoritySection(sectionId: string): Promise<AuthoritySectionRecord | null> {
    const { data, error } = await this.supabase
      .from("authority_sections")
      .select("id,authority_id,section_number,heading,body")
      .eq("id", sectionId)
      .maybeSingle();
    if (error) throw new Error(`Section lookup failed: ${error.message}`);
    if (!data) return null;
    return {
      id: data.id as string,
      authorityId: data.authority_id as string,
      sectionNumber: data.section_number as string,
      heading: (data.heading as string | null) ?? null,
      body: data.body as string,
    };
  }

  async verifyCitation(
    citation: string,
    _context?: CitationContext,
  ): Promise<CitationVerification> {
    const jurisdictionId = await this.getJurisdictionId();
    if (!jurisdictionId) {
      return {
        input: citation,
        parsed: null,
        status: "not_found",
        matchedAuthorityId: null,
        matchedSectionId: null,
        matchConfidence: 0,
        reason: "The Nigeria jurisdiction has not been seeded in this project.",
        candidates: [],
      };
    }

    const normalized = normalise(citation);
    const { data, error } = await this.supabase
      .from("authorities")
      .select("id,title,citation,normalized_citation")
      .eq("jurisdiction_id", jurisdictionId)
      .ilike("normalized_citation", `%${searchTerm(citation)}%`)
      .limit(6);
    if (error) throw new Error(`Citation check failed: ${error.message}`);

    const rows = (data ?? []) as Array<{
      id: string;
      title: string;
      citation: string;
      normalized_citation: string;
    }>;
    const exact = rows.find((row) => normalise(row.normalized_citation) === normalized) ?? null;

    if (exact) {
      return {
        input: citation,
        parsed: null,
        status: "verified",
        matchedAuthorityId: exact.id,
        matchedSectionId: null,
        matchConfidence: 1,
        reason: "Exact normalised match against a record in the active jurisdiction pack.",
        candidates: [
          {
            authorityId: exact.id,
            citation: exact.citation,
            title: exact.title,
            status: "verified",
          },
        ],
      };
    }

    if (rows.length > 0) {
      return {
        input: citation,
        parsed: null,
        status: "unverified",
        matchedAuthorityId: null,
        matchedSectionId: null,
        matchConfidence: 0.4,
        reason:
          "No exact match. Similar records exist, but counsel must confirm the citation manually.",
        candidates: rows.map((row) => ({
          authorityId: row.id,
          citation: row.citation,
          title: row.title,
          status: "unverified" as const,
        })),
      };
    }

    return {
      input: citation,
      parsed: null,
      status: "not_found",
      matchedAuthorityId: null,
      matchedSectionId: null,
      matchConfidence: 0,
      reason:
        "No record in the active jurisdiction pack. Juris does not treat a model-generated citation as authority.",
      candidates: [],
    };
  }

  async searchReadings(query: ReadingQuery): Promise<ReadingHit[]> {
    const term = searchTerm(query.text);
    const jurisdictionId = await this.getJurisdictionId();
    if (!term || !jurisdictionId) return [];

    let request = this.supabase
      .from("readings")
      .select("id,title,author,kind,year,publisher,topics,relevance_note,source,is_sample")
      .eq("jurisdiction_id", jurisdictionId)
      .or(`title.ilike.%${term}%,author.ilike.%${term}%,relevance_note.ilike.%${term}%`)
      .limit(clampLimit(query.limit));

    if (query.kinds?.length) request = request.in("kind", query.kinds);

    const { data, error } = await request;
    if (error) throw new Error(`Reading search failed: ${error.message}`);

    return ((data ?? []) as ReadingRow[]).map((row) => ({
      id: row.id,
      title: row.title,
      author: row.author,
      kind: row.kind,
      year: row.year,
      publisher: row.publisher,
      relevanceNote: row.relevance_note,
      isSample: row.is_sample,
      score: 0.7,
    }));
  }

  async listReadings(): Promise<ReadingRecord[]> {
    const jurisdictionId = await this.getJurisdictionId();
    if (!jurisdictionId) return [];
    const { data } = await this.supabase
      .from("readings")
      .select("id,title,author,kind,year,publisher,topics,relevance_note,source,is_sample")
      .eq("jurisdiction_id", jurisdictionId)
      .order("title", { ascending: true })
      .limit(50);
    return ((data ?? []) as ReadingRow[]).map((row) => ({
      id: row.id,
      jurisdictionCode: this.jurisdictionCode,
      title: row.title,
      author: row.author,
      kind: row.kind,
      year: row.year,
      publisher: row.publisher,
      topics: row.topics,
      relevanceNote: row.relevance_note,
      isSample: row.is_sample,
      source: row.source,
    }));
  }
}

export function createDatabaseLegalDataProvider(
  supabase: SupabaseClient,
  jurisdictionCode: string,
): DatabaseLegalDataProvider {
  return new DatabaseLegalDataProvider(supabase, jurisdictionCode);
}
