import { jurisdictionPackSchema, type JurisdictionPack } from "@/lib/packs/types";

function findDuplicates(values: string[]): string[] {
  const seen = new Set<string>();
  const duplicates = new Set<string>();
  for (const value of values) {
    if (seen.has(value)) duplicates.add(value);
    seen.add(value);
  }
  return [...duplicates];
}

/**
 * Validates a pack at the boundary. Throws with a readable message rather than
 * allowing a malformed pack to degrade retrieval silently.
 */
export function validatePack(input: unknown): JurisdictionPack {
  const result = jurisdictionPackSchema.safeParse(input);
  if (!result.success) {
    const issues = result.error.issues
      .map((issue) => `${issue.path.join(".") || "pack"}: ${issue.message}`)
      .join("; ");
    throw new Error(`Invalid jurisdiction pack: ${issues}`);
  }

  const pack = result.data;
  const problems: string[] = [];

  const courtIds = pack.courts.map((court) => court.id);
  const duplicateCourts = findDuplicates(courtIds);
  if (duplicateCourts.length > 0) {
    problems.push(`duplicate court ids: ${duplicateCourts.join(", ")}`);
  }

  const citationIds = pack.citationFormats.map((format) => format.id);
  const duplicateCitations = findDuplicates(citationIds);
  if (duplicateCitations.length > 0) {
    problems.push(`duplicate citation format ids: ${duplicateCitations.join(", ")}`);
  }

  const legislationIds = pack.legislation.map((item) => item.id);
  const duplicateLegislation = findDuplicates(legislationIds);
  if (duplicateLegislation.length > 0) {
    problems.push(`duplicate legislation ids: ${duplicateLegislation.join(", ")}`);
  }

  if (!pack.courts.some((court) => court.level === "apex")) {
    problems.push("pack must define an apex court");
  }

  for (const court of pack.courts) {
    if (court.rank < 0 || court.rank > 100) {
      problems.push(`court ${court.id} has an out-of-range rank`);
    }
  }

  for (const format of pack.citationFormats) {
    if (format.verification === "confirmed" && format.pattern === null) {
      problems.push(`citation format ${format.id} is confirmed but has no pattern`);
    }
    if (format.verification !== "confirmed" && format.pattern !== null) {
      problems.push(
        `citation format ${format.id} has a pattern while unconfirmed; confirm the format before adding it`,
      );
    }
  }

  if (problems.length > 0) {
    throw new Error(`Invalid jurisdiction pack ${pack.manifest.code}: ${problems.join("; ")}`);
  }

  return pack;
}
