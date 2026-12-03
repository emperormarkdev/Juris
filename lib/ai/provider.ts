import "server-only";

import { GeminiProvider } from "@/lib/ai/gemini";
import type { AiProvider } from "@/lib/ai/types";

const DEFAULT_GEMINI_MODEL = "gemini-4-hydrogen";

function readGeminiKey(): string | undefined {
  return process.env.GEMINI_API_KEY?.trim() || process.env.GOOGLE_API_KEY?.trim() || undefined;
}

export function isAiConfigured(): boolean {
  return Boolean(readGeminiKey());
}

export function getAiProvider(): AiProvider {
  const apiKey = readGeminiKey();
  if (!apiKey) {
    throw new Error(
      "AI analysis is not configured. Add GEMINI_API_KEY to your environment variables and redeploy.",
    );
  }

  const model =
    process.env.GEMINI_MODEL?.trim() || process.env.AI_MODEL?.trim() || DEFAULT_GEMINI_MODEL;

  return new GeminiProvider(apiKey, model);
}
