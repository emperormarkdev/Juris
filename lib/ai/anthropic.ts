import "server-only";

import { z } from "zod";

import type { AiProvider, AiStructuredRequest, AiStructuredResult } from "@/lib/ai/types";

interface AnthropicResponse {
  content?: Array<{
    type: string;
    text?: string;
    name?: string;
    input?: unknown;
  }>;
  usage?: { input_tokens?: number; output_tokens?: number };
  stop_reason?: string;
  error?: { message?: string };
}

export class AnthropicProvider implements AiProvider {
  readonly id = "anthropic";
  readonly model: string;
  private readonly apiKey: string;

  constructor(apiKey: string, model: string) {
    this.apiKey = apiKey;
    this.model = model;
  }

  async generateStructured<TSchema extends z.ZodType>(
    request: AiStructuredRequest<TSchema>,
  ): Promise<AiStructuredResult<z.infer<TSchema>>> {
    const startedAt = Date.now();
    const schema = z.toJSONSchema(request.schema, { io: "input" }) as Record<string, unknown>;

    const response = await fetch("https://api.anthropic.com/v1/messages", {
      method: "POST",
      headers: {
        "content-type": "application/json",
        "x-api-key": this.apiKey,
        "anthropic-version": "2023-06-01",
      },
      body: JSON.stringify({
        model: this.model,
        max_tokens: Math.min(request.maxOutputTokens ?? 4096, 8192),
        temperature: request.temperature ?? 0.2,
        system: request.system,
        messages: [{ role: "user", content: request.prompt }],
        tools: [
          {
            name: "emit_result",
            description: "Return the structured result. Do not include commentary outside it.",
            input_schema: schema,
          },
        ],
        tool_choice: { type: "tool", name: "emit_result" },
      }),
      signal: AbortSignal.timeout(120_000),
    });

    const payload = (await response.json().catch(() => ({}))) as AnthropicResponse;

    if (!response.ok) {
      throw new Error(
        payload.error?.message || `Anthropic request failed (${response.status})`,
      );
    }

    const toolUse = payload.content?.find(
      (block) => block.type === "tool_use" && block.name === "emit_result",
    );
    if (!toolUse) {
      throw new Error(
        payload.stop_reason === "max_tokens"
          ? "The model ran out of room before returning a complete result."
          : "The model did not return a structured result.",
      );
    }

    const parsed = request.schema.safeParse(toolUse.input);
    if (!parsed.success) {
      throw new Error("The model returned a result that did not match the required structure.");
    }

    return {
      data: parsed.data,
      usage: {
        inputTokens: payload.usage?.input_tokens ?? 0,
        outputTokens: payload.usage?.output_tokens ?? 0,
        latencyMs: Date.now() - startedAt,
        model: this.model,
        provider: this.id,
      },
    };
  }
}
