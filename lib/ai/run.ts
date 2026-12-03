import "server-only";

import { createHash } from "node:crypto";
import type { SupabaseClient } from "@supabase/supabase-js";
import type { z } from "zod";

import { getAiProvider } from "@/lib/ai/provider";
import type { AiStructuredRequest } from "@/lib/ai/types";

export interface AiRunResult<T> {
  data: T;
  model: string;
  provider: string;
  generationId: string;
}

function errorCode(error: unknown): string {
  const message = error instanceof Error ? error.message : String(error);
  if (message.includes("AI_QUOTA_EXCEEDED")) return "quota_exceeded";
  if (message.includes("NOT_AUTHORISED")) return "not_authorised";
  return "generation_failed";
}

export function friendlyAiError(error: unknown): string {
  const message =
    error instanceof Error ? error.message : "The analysis could not be completed.";
  if (message.includes("AI_QUOTA_EXCEEDED")) {
    return "This firm has reached its AI allowance for the month. You can still edit and export existing work.";
  }
  if (message.includes("GEMINI_API_KEY") || message.includes("ANTHROPIC_API_KEY")) {
    return "AI analysis is not configured. Add GEMINI_API_KEY to your environment variables.";
  }
  if (message.includes("NOT_AUTHORISED")) {
    return "Your role does not allow this action.";
  }
  if (/\b(503|429|UNAVAILABLE|high demand|overloaded)\b/i.test(message)) {
    return "The AI service is temporarily busy. Please try again in a few seconds.";
  }
  return message;
}

export async function runAiGeneration<TSchema extends z.ZodType>(
  supabase: SupabaseClient,
  matterId: string | null,
  request: AiStructuredRequest<TSchema>,
): Promise<AiRunResult<z.infer<TSchema>>> {
  const provider = getAiProvider();

  const { data: generationId, error: reserveError } = await supabase.rpc(
    "reserve_ai_generation",
    {
      p_feature: request.feature,
      p_matter_id: matterId,
      p_provider: provider.id,
      p_model: provider.model,
    },
  );

  if (reserveError) throw new Error(reserveError.message);

  const startedAt = Date.now();
  const requestHash = createHash("sha256")
    .update(`${request.system}\n${request.prompt}`)
    .digest("hex");

  try {
    const result = await provider.generateStructured(request);
    await supabase.rpc("complete_ai_generation", {
      p_id: generationId as string,
      p_status: "succeeded",
      p_input_tokens: result.usage.inputTokens,
      p_output_tokens: result.usage.outputTokens,
      p_latency_ms: result.usage.latencyMs,
      p_request_hash: requestHash,
      p_error_code: null,
    });

    return {
      data: result.data,
      model: result.usage.model,
      provider: result.usage.provider,
      generationId: generationId as string,
    };
  } catch (error) {
    await supabase.rpc("complete_ai_generation", {
      p_id: generationId as string,
      p_status: "failed",
      p_input_tokens: 0,
      p_output_tokens: 0,
      p_latency_ms: Date.now() - startedAt,
      p_request_hash: requestHash,
      p_error_code: errorCode(error),
    });
    throw error;
  }
}
