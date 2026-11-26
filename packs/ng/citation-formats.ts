import type { CitationFormatDefinition } from "@/lib/packs/types";

/**
 * Deliberately no regular expressions yet. The user will confirm Nigerian
 * reporter punctuation and field ordering with practising lawyers. Until then
 * every format is config-only and the parser must not be used to mark a
 * citation verified.
 */
export const ngCitationFormats = [
  {
    id: "nwlr",
    label: "Nigerian Weekly Law Reports (NWLR)",
    pattern: null,
    fields: {},
    verification: "confirm_required",
    example: null,
    notes: "Pattern awaiting confirmation of volume, part and page conventions.",
  },
  {
    id: "scnj",
    label: "Supreme Court of Nigeria Judgments (SCNJ)",
    pattern: null,
    fields: {},
    verification: "confirm_required",
    example: null,
    notes: "Pattern awaiting confirmation.",
  },
  {
    id: "lpelr",
    label: "LawPavilion Electronic Law Report (LPELR)",
    pattern: null,
    fields: {},
    verification: "confirm_required",
    example: null,
    notes: "Pattern awaiting confirmation, including court suffix conventions.",
  },
  {
    id: "fwlr",
    label: "Federation Weekly Law Reports (FWLR)",
    pattern: null,
    fields: {},
    verification: "confirm_required",
    example: null,
    notes: "Pattern awaiting confirmation.",
  },
] satisfies CitationFormatDefinition[];
