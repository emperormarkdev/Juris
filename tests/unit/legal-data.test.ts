import { describe, expect, it } from "vitest";

import {
  assertAuthorityMatchesJurisdiction,
  JurisdictionMismatchError,
} from "@/lib/legal-data/jurisdiction-filter";
import { SampleProvider } from "@/lib/legal-data/sample-provider";
import type { AuthorityRecord } from "@/lib/legal-data/types";

const AUTHORITY: AuthorityRecord = {
  id: "sample-authority-1",
  jurisdictionCode: "ng",
  packVersion: "1.0.0-draft",
  scope: "domestic",
  kind: "statute",
  title: "SAMPLE: NOT REAL — Verification Fixture Act",
  citation: "SAMPLE: NOT REAL (2026) 1 SAMPLE 1",
  normalizedCitation: "SAMPLE: NOT REAL (2026) 1 SAMPLE 1",
  courtId: null,
  courtName: null,
  courtRank: null,
  bindingLabel: null,
  year: 2026,
  isSample: true,
  source: "sample",
};

describe("jurisdiction isolation", () => {
  it("accepts a record from the provider's jurisdiction", () => {
    expect(() => assertAuthorityMatchesJurisdiction(AUTHORITY, "ng")).not.toThrow();
  });

  it("rejects a record from another jurisdiction", () => {
    expect(() => assertAuthorityMatchesJurisdiction(AUTHORITY, "gh")).toThrow(
      JurisdictionMismatchError,
    );
  });

  it("refuses to construct a provider with a cross-jurisdiction record", () => {
    expect(
      () =>
        new SampleProvider({
          jurisdictionCode: "gh",
          packVersion: "1.0.0",
          authorities: [AUTHORITY],
        }),
    ).toThrow(JurisdictionMismatchError);
  });
});

describe("SampleProvider", () => {
  it("returns no authorities in the Phase 1 seed", async () => {
    const provider = new SampleProvider({
      jurisdictionCode: "ng",
      packVersion: "1.0.0-draft",
    });

    await expect(provider.searchAuthorities({ text: "evidence" })).resolves.toEqual([]);
    await expect(provider.searchReadings({ text: "evidence" })).resolves.toEqual([]);
  });

  it("reports an unmatched citation as not_found, never unverified-as-fact", async () => {
    const provider = new SampleProvider({
      jurisdictionCode: "ng",
      packVersion: "1.0.0-draft",
    });

    const verification = await provider.verifyCitation("(2019) 12 NWLR (Pt. 1) 1");
    expect(verification.status).toBe("not_found");
    expect(verification.matchedAuthorityId).toBeNull();
    expect(verification.reason).toMatch(/No matching record/);
  });

  it("verifies only an exact normalised match against a provider record", async () => {
    const provider = new SampleProvider({
      jurisdictionCode: "ng",
      packVersion: "1.0.0-draft",
      authorities: [AUTHORITY],
    });

    const hit = await provider.verifyCitation("sample not real 2026 1 sample 1");
    expect(hit.status).toBe("verified");
    expect(hit.matchedAuthorityId).toBe(AUTHORITY.id);
    expect(hit.matchConfidence).toBe(1);

    const miss = await provider.verifyCitation("SAMPLE: NOT REAL (2026) 2 SAMPLE 99");
    expect(miss.status).toBe("not_found");
  });

  it("stores the sample provenance so the UI can label it", async () => {
    const provider = new SampleProvider({
      jurisdictionCode: "ng",
      packVersion: "1.0.0-draft",
      authorities: [AUTHORITY],
    });

    const authority = await provider.getAuthority(AUTHORITY.id);
    expect(authority?.isSample).toBe(true);
    expect(authority?.source).toBe("sample");
  });
});
