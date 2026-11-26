import type { z } from "zod";

export type AiFeature =
  | "snapshot"
  | "strategy"
  | "draft"
  | "citation_check"
  | "opposing_counsel"
  | "deadline_extract";

export interface AiStructuredRequest<TSchema extends z.ZodType> {
  feature: AiFeature;
  system: string;
  prompt: string;
  schema: TSchema;
  /** Internal record IDs the model is allowed to reference. */
  allowedAuthorityIds?: string[];
  maxOutputTokens?: number;
  temperature?: number;
}

export interface AiUsage {
  inputTokens: number;
  outputTokens: number;
  latencyMs: number;
  model: string;
  provider: string;
}

export interface AiStructuredResult<T> {
  data: T;
  usage: AiUsage;
}

export interface AiProvider {
  readonly id: string;
  readonly model: string;
  generateStructured<TSchema extends z.ZodType>(
    request: AiStructuredRequest<TSchema>,
  ): Promise<AiStructuredResult<z.infer<TSchema>>>;
}
