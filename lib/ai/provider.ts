import "server-only";

import { AnthropicProvider } from "@/lib/ai/anthropic";
import type { AiProvider } from "@/lib/ai/types";

export function isAiConfigured(): boolean {
  return Boolean(process.env.ANTHROPIC_API_KEY?.trim());
}

export function getAiProvider(): AiProvider {
  const apiKey = process.env.ANTHROPIC_API_KEY?.trim();
  if (!apiKey) {
    throw new Error(
      "AI analysis is not configured. Add ANTHROPIC_API_KEY to .env.local and restart the server.",
    );
  }

  return new AnthropicProvider(apiKey, process.env.AI_MODEL?.trim() || "claude-sonnet-5-5");
}
