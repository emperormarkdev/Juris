import { ngPack } from "@/packs/ng";
import { validatePack } from "@/lib/packs/validate";
import type { JurisdictionPack } from "@/lib/packs/types";

const rawPacks: Record<string, unknown> = {
  ng: ngPack,
};

const validatedPacks = new Map<string, JurisdictionPack>();

export function getPack(jurisdictionCode: string): JurisdictionPack {
  const normalized = jurisdictionCode.trim().toLowerCase();
  const cached = validatedPacks.get(normalized);
  if (cached) return cached;

  const raw = rawPacks[normalized];
  if (!raw) {
    throw new Error(`No jurisdiction pack registered for "${jurisdictionCode}".`);
  }

  const pack = validatePack(raw);
  if (pack.manifest.code !== normalized) {
    throw new Error(
      `Jurisdiction pack registry key "${normalized}" does not match manifest code "${pack.manifest.code}".`,
    );
  }

  validatedPacks.set(normalized, pack);
  return pack;
}

export function listPacks(): JurisdictionPack[] {
  return Object.keys(rawPacks).map((code) => getPack(code));
}

export function getDefaultPack(): JurisdictionPack {
  return getPack("ng");
}
