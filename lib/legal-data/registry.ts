import { getPack } from "@/lib/packs/registry";
import { SampleProvider } from "@/lib/legal-data/sample-provider";
import type { LegalDataProvider } from "@/lib/legal-data/types";

/**
 * The only factory the app should use. Replacing SampleProvider with a hybrid
 * licensed provider must not require changes in features.
 */
export function createLegalDataProvider(jurisdictionCode: string): LegalDataProvider {
  const pack = getPack(jurisdictionCode);
  return new SampleProvider({
    jurisdictionCode: pack.manifest.code,
    packVersion: pack.manifest.version,
  });
}
