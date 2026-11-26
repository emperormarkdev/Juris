import { describe, expect, it } from "vitest";

import { getPack, listPacks } from "@/lib/packs/registry";
import { validatePack } from "@/lib/packs/validate";
import { ngPack } from "@/packs/ng";

describe("jurisdiction packs", () => {
  it("validates the Nigeria pack and exposes it through the registry", () => {
    const pack = validatePack(ngPack);
    expect(pack.manifest.code).toBe("ng");
    expect(pack.manifest.name).toBe("Nigeria");
    expect(getPack("ng")).toEqual(pack);
    expect(listPacks().map((entry) => entry.manifest.code)).toEqual(["ng"]);
  });

  it("contains an apex court and a coherent court hierarchy", () => {
    const pack = getPack("ng");
    const apex = pack.courts.filter((court) => court.level === "apex");
    expect(apex).toHaveLength(1);
    expect(apex[0]?.id).toBe("ng-supreme-court");
    expect(apex[0]?.rank).toBe(100);

    const ranks = pack.courts.map((court) => court.rank);
    expect(Math.max(...ranks)).toBe(100);
    expect(ranks.every((rank) => rank >= 0 && rank <= 100)).toBe(true);
  });

  it("keeps every citation pattern unconfirmed until a lawyer checks the format", () => {
    const pack = getPack("ng");
    expect(pack.citationFormats.map((format) => format.id).sort()).toEqual([
      "fwlr",
      "lpelr",
      "nwlr",
      "scnj",
    ]);

    for (const format of pack.citationFormats) {
      expect(format.verification).toBe("confirm_required");
      expect(format.pattern).toBeNull();
      expect(format.example).toBeNull();
    }
  });

  it("ships no case law, section text or limitation periods", () => {
    const pack = getPack("ng");
    expect(pack.limitationPeriods).toEqual([]);
    expect(pack.templates).toEqual([]);
  });

  it("rejects an unconfirmed citation format that silently gains a pattern", () => {
    const first = ngPack.citationFormats[0];
    expect(first).toBeDefined();
    if (!first) return;

    const badPack = {
      ...ngPack,
      citationFormats: [{ ...first, pattern: "\\(\\d{4}\\)" }],
    };

    expect(() => validatePack(badPack)).toThrow(/unconfirmed/);
  });

  it("rejects duplicate court identifiers", () => {
    const court = ngPack.courts[0];
    expect(court).toBeDefined();
    if (!court) return;

    const badPack = {
      ...ngPack,
      courts: [...ngPack.courts, { ...court, name: "Duplicate court" }],
    };

    expect(() => validatePack(badPack)).toThrow(/duplicate court ids/);
  });
});
