import "server-only";

import type { AiProvider } from "@/lib/ai/types";

/**
 * No AI call is made in Phase 1. Features must resolve their provider here so
 * the model and vendor can be swapped in one place once Phase 3 begins.
 */
export function getAiProvider(): AiProvider {
  throw new Error(
    "AI features are not enabled in Phase 1. Configure the provider in /lib/ai before using this path.",
  );
}
