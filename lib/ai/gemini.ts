import "server-only";

import { GoogleGenAI } from "@google/genai";
import { z } from "zod";

import type { AiProvider, AiStructuredRequest, AiStructuredResult } from "@/lib/ai/types";

const FALLBACK_MODELS = ["gemini-4-hydrogen", "gemini-3.5-flash-lite"] as const;

function cleanSchemaForGemini(schema: Record<string, unknown>): Record<string, unknown> {
  const cleaned = { ...schema };
  delete cleaned.$schema;
  return cleaned;
}

function isTransientDemandError(error: unknown): boolean {
  const message = error instanceof Error ? error.message : String(error);
  const status =
    typeof error === "object" && error !== null && "status" in error
      ? Number((error as { status?: unknown }).status)
      : NaN;
  if (status === 429 || status === 503 || status === 500) return true;
  return /\b(503|429|UNAVAILABLE|RESOURCE_EXHAUSTED|high demand|overloaded)\b/i.test(message);
}

function delay(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

export class GeminiProvider implements AiProvider {
  readonly id = "gemini";
  readonly model: string;
  private readonly client: GoogleGenAI;

  constructor(apiKey: string, model: string) {
    this.model = model;
    this.client = new GoogleGenAI({ apiKey });
  }

  async generateStructured<TSchema extends z.ZodType>(
    request: AiStructuredRequest<TSchema>,
  ): Promise<AiStructuredResult<z.infer<TSchema>>> {
    const startedAt = Date.now();
    const rawSchema = z.toJSONSchema(request.schema, { io: "input" }) as Record<string, unknown>;
    const schema = cleanSchemaForGemini(rawSchema);

    const candidates = Array.from(new Set([this.model, ...FALLBACK_MODELS]));
    let lastError: unknown = null;

    for (let index = 0; index < candidates.length; index++) {
      const candidateModel = candidates[index];
      try {
        const interaction = await this.client.interactions.create({
          model: candidateModel,
          system_instruction: request.system,
          input: request.prompt,
          store: false,
          generation_config: {
            temperature: request.temperature ?? 0.2,
            max_output_tokens: Math.min(request.maxOutputTokens ?? 4096, 8192),
          },
          response_format: {
            type: "text",
            mime_type: "application/json",
            schema,
          },
        });

        const text = interaction.output_text?.trim();
        if (!text) {
          throw new Error("The model did not return a structured result.");
        }

        let json: unknown;
        try {
          json = JSON.parse(text);
        } catch {
          throw new Error("The model returned invalid JSON.");
        }

        const parsed = request.schema.safeParse(json);
        if (!parsed.success) {
          throw new Error(
            "The model returned a result that did not match the required structure.",
          );
        }

        const usage = interaction.usage;

        return {
          data: parsed.data,
          usage: {
            inputTokens: usage?.total_input_tokens ?? 0,
            outputTokens: usage?.total_output_tokens ?? 0,
            latencyMs: Date.now() - startedAt,
            model: candidateModel,
            provider: this.id,
          },
        };
      } catch (error) {
        lastError = error;
        if (!isTransientDemandError(error) || index === candidates.length - 1) {
          throw error;
        }
        await delay(600);
      }
    }

    throw lastError ?? new Error("The analysis could not be completed.");
  }
}
