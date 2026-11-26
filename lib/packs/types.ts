import { z } from "zod";

export const courtDefinitionSchema = z.object({
  id: z.string().min(1),
  name: z.string().min(1),
  rank: z.number().int().min(0).max(100),
  bindingLabel: z.string().min(1),
  level: z.enum(["apex", "appellate", "superior", "lower"]),
  states: z.union([z.literal("all"), z.array(z.string())]),
  notes: z.string().optional(),
});

export const citationFormatDefinitionSchema = z.object({
  id: z.string().min(1),
  label: z.string().min(1),
  pattern: z.string().min(1).nullable(),
  fields: z.record(z.string(), z.string()),
  verification: z.enum(["sample_verify", "confirm_required", "confirmed"]),
  example: z.string().min(1).nullable(),
  notes: z.string().optional(),
});

export const legislationDefinitionSchema = z.object({
  id: z.string().min(1),
  title: z.string().min(1),
  year: z.number().int().min(1800).max(2200).nullable(),
  scope: z.enum(["federal", "state"]),
  status: z.enum(["in_force", "amended", "repealed"]),
  citationAlias: z.string().optional(),
  verification: z.enum(["sample_verify", "confirm_required", "confirmed"]),
  notes: z.string().optional(),
});

export const limitationPeriodSchema = z.object({
  id: z.string().min(1),
  causeOfAction: z.string().min(1),
  periodLabel: z.string().min(1),
  source: z.string().min(1),
  verification: z.enum(["sample_verify", "confirm_required", "confirmed"]),
  notes: z.string().optional(),
});

export const documentTemplateSchema = z.object({
  id: z.string().min(1),
  label: z.string().min(1),
  fileName: z.string().min(1),
  status: z.enum(["planned", "available"]),
});

export const jurisdictionPackSchema = z.object({
  manifest: z.object({
    code: z
      .string()
      .min(2)
      .max(8)
      .regex(/^[a-z0-9-]+$/, "Pack code must be lower-case letters, digits or hyphens"),
    name: z.string().min(1),
    version: z.string().min(1),
    status: z.enum(["draft", "active"]),
    supportedStates: z.array(z.string().min(1)),
    createdAt: z.string().min(1),
    notes: z.string().optional(),
  }),
  courts: z.array(courtDefinitionSchema).min(1),
  citationFormats: z.array(citationFormatDefinitionSchema),
  legislation: z.array(legislationDefinitionSchema),
  limitationPeriods: z.array(limitationPeriodSchema),
  templates: z.array(documentTemplateSchema),
  promptRules: z.array(z.string().min(1)),
});

export type CourtDefinition = z.infer<typeof courtDefinitionSchema>;
export type CitationFormatDefinition = z.infer<typeof citationFormatDefinitionSchema>;
export type LegislationDefinition = z.infer<typeof legislationDefinitionSchema>;
export type LimitationPeriod = z.infer<typeof limitationPeriodSchema>;
export type DocumentTemplateDefinition = z.infer<typeof documentTemplateSchema>;
export type JurisdictionPack = z.infer<typeof jurisdictionPackSchema>;
export type JurisdictionCode = string;
