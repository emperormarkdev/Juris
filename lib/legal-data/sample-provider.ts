import {
  assertAuthorityMatchesJurisdiction,
  validateAuthorityHits,
} from "@/lib/legal-data/jurisdiction-filter";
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

interface SampleProviderOptions {
  jurisdictionCode: string;
  packVersion: string;
  authorities?: AuthorityRecord[];
  sections?: AuthoritySectionRecord[];
  readings?: ReadingRecord[];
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
  return Math.min(Math.max(Math.trunc(value), 1), 100);
}

/**
 * Phase 1 provider. It contains no legal records. When records are wired in
 * (licensed data or explicitly labelled sample records), every read passes
 * through the jurisdiction guard.
 */
export class SampleProvider implements LegalDataProvider {
  readonly jurisdictionCode: string;
  readonly packVersion: string;

  private readonly authorities: AuthorityRecord[];
  private readonly sections: AuthoritySectionRecord[];
  private readonly readings: ReadingRecord[];

  constructor(options: SampleProviderOptions) {
    this.jurisdictionCode = options.jurisdictionCode;
    this.packVersion = options.packVersion;
    this.authorities = options.authorities ?? [];
    this.sections = options.sections ?? [];
    this.readings = options.readings ?? [];

    for (const authority of this.authorities) {
      assertAuthorityMatchesJurisdiction(authority, this.jurisdictionCode);
    }
    for (const reading of this.readings) {
      if (reading.jurisdictionCode !== this.jurisdictionCode) {
        throw new Error(
          `Reading ${reading.id} belongs to "${reading.jurisdictionCode}", expected "${this.jurisdictionCode}".`,
        );
      }
    }
  }

  async searchAuthorities(query: AuthorityQuery): Promise<AuthorityHit[]> {
    const limit = clampLimit(query.limit);
    const needle = normalise(query.text);
    if (needle.length === 0) return [];

    const kinds = query.kinds;
    const scope = query.scope ?? "domestic";

    const hits = this.authorities
      .filter((authority) => authority.scope === scope)
      .filter((authority) => (kinds ? kinds.includes(authority.kind) : true))
      .filter((authority) =>
        query.courtIds ? query.courtIds.includes(authority.courtId ?? "") : true,
      )
      .map((authority) => {
        const haystack = normalise(`${authority.title} ${authority.citation}`);
        const matched = needle
          .split(" ")
          .filter((token) => token.length > 2)
          .every((token) => haystack.includes(token));
        if (!matched) return null;

        const hit: AuthorityHit = {
          authority,
          score: 0.5,
          snippet: authority.title,
          whyRelevant: "Keyword match in the sample record.",
          matchedVia: "keyword",
        };
        return hit;
      })
      .filter((hit): hit is AuthorityHit => hit !== null)
      .slice(0, limit);

    return validateAuthorityHits(hits, this.jurisdictionCode);
  }

  async getAuthority(authorityId: string): Promise<AuthorityRecord | null> {
    const authority = this.authorities.find((record) => record.id === authorityId) ?? null;
    if (!authority) return null;
    assertAuthorityMatchesJurisdiction(authority, this.jurisdictionCode);
    return authority;
  }

  async getAuthoritySection(sectionId: string): Promise<AuthoritySectionRecord | null> {
    const section = this.sections.find((record) => record.id === sectionId) ?? null;
    if (!section) return null;

    const authority = await this.getAuthority(section.authorityId);
    if (!authority) {
      throw new Error(
        `Section ${sectionId} points to an authority outside the provider's jurisdiction.`,
      );
    }
    return section;
  }

  async verifyCitation(
    citation: string,
    _context?: CitationContext,
  ): Promise<CitationVerification> {
    const normalizedInput = normalise(citation);
    const match =
      this.authorities.find(
        (authority) => normalise(authority.normalizedCitation) === normalizedInput,
      ) ?? null;

    if (!match) {
      return {
        input: citation,
        parsed: null,
        status: "not_found",
        matchedAuthorityId: null,
        matchedSectionId: null,
        matchConfidence: 0,
        reason:
          "No matching record in this jurisdiction pack. A model-generated citation is not authority.",
        candidates: [],
      };
    }

    return {
      input: citation,
      parsed: null,
      status: "verified",
      matchedAuthorityId: match.id,
      matchedSectionId: null,
      matchConfidence: 1,
      reason: "Exact normalised citation match against a record in this jurisdiction pack.",
      candidates: [
        {
          authorityId: match.id,
          citation: match.citation,
          title: match.title,
          status: "verified",
        },
      ],
    };
  }

  async searchReadings(query: ReadingQuery): Promise<ReadingHit[]> {
    const limit = clampLimit(query.limit);
    const needle = normalise(query.text);
    if (needle.length === 0) return [];

    return this.readings
      .filter((reading) => (query.kinds ? query.kinds.includes(reading.kind) : true))
      .filter((reading) => {
        const haystack = normalise(
          `${reading.title} ${reading.author} ${reading.topics.join(" ")} ${reading.relevanceNote}`,
        );
        return needle
          .split(" ")
          .filter((token) => token.length > 2)
          .every((token) => haystack.includes(token));
      })
      .slice(0, limit)
      .map((reading) => ({
        id: reading.id,
        title: reading.title,
        author: reading.author,
        kind: reading.kind,
        year: reading.year,
        publisher: reading.publisher,
        relevanceNote: reading.relevanceNote,
        isSample: reading.isSample,
        score: 0.5,
      }));
  }
}
