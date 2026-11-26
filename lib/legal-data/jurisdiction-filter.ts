import type { AuthorityHit, AuthorityRecord } from "@/lib/legal-data/types";

export class JurisdictionMismatchError extends Error {
  constructor(
    public readonly expected: string,
    public readonly received: string,
    public readonly authorityId: string,
  ) {
    super(
      `Authority ${authorityId} belongs to jurisdiction "${received}" but provider is scoped to "${expected}".`,
    );
    this.name = "JurisdictionMismatchError";
  }
}

/**
 * Every retrieval path passes through here, even when the SQL query is already
 * scoped. A cross-jurisdiction record is a programming error, not a result to
 * silently drop.
 */
export function assertAuthorityMatchesJurisdiction(
  authority: AuthorityRecord,
  jurisdictionCode: string,
): void {
  if (authority.jurisdictionCode !== jurisdictionCode) {
    throw new JurisdictionMismatchError(
      jurisdictionCode,
      authority.jurisdictionCode,
      authority.id,
    );
  }
}

export function filterAuthoritiesByJurisdiction(
  authorities: AuthorityRecord[],
  jurisdictionCode: string,
): AuthorityRecord[] {
  for (const authority of authorities) {
    assertAuthorityMatchesJurisdiction(authority, jurisdictionCode);
  }
  return authorities;
}

export function validateAuthorityHits(
  hits: AuthorityHit[],
  jurisdictionCode: string,
): AuthorityHit[] {
  for (const hit of hits) {
    assertAuthorityMatchesJurisdiction(hit.authority, jurisdictionCode);
  }
  return hits;
}
