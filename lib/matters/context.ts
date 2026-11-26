import "server-only";

import type { SupabaseClient } from "@supabase/supabase-js";

import { listMatterDocuments } from "@/lib/db/queries/matters";
import type { DocumentRecord, MatterRecord } from "@/lib/db/types";

interface ChunkRow {
  document_id: string;
  page_number: number | null;
  chunk_index: number;
  content: string;
}

export interface MatterContext {
  matter: MatterRecord;
  documents: DocumentRecord[];
  allowedDocumentIds: string[];
  sourceText: string;
  sourceCount: number;
  truncated: boolean;
}

export function matterHeading(matter: MatterRecord): string {
  return [
    `Matter: ${matter.title}`,
    `Client: ${matter.client_name || "not stated"}`,
    `Type: ${matter.matter_type}; side: ${matter.side}; status: ${matter.status}`,
    `Jurisdiction: ${matter.state_code}, Nigeria`,
    `Court: ${matter.court_name || "not stated"}`,
    `Suit number: ${matter.suit_number || "not stated"}`,
    `Criminal law regime: ${matter.criminal_law_regime}`,
    `Brief summary supplied by counsel: ${matter.brief_summary || "none"}`,
  ].join("\n");
}

export async function loadMatterContext(
  supabase: SupabaseClient,
  matter: MatterRecord,
  maxChars = 60_000,
): Promise<MatterContext> {
  const documents = await listMatterDocuments(supabase, matter.id);
  if (documents.length === 0) {
    return {
      matter,
      documents,
      allowedDocumentIds: [],
      sourceText: "No documents have been uploaded to this matter.",
      sourceCount: 0,
      truncated: false,
    };
  }

  const documentIds = documents.map((document) => document.id);
  const { data, error } = await supabase
    .from("document_chunks")
    .select("document_id,page_number,chunk_index,content")
    .eq("matter_id", matter.id)
    .in("document_id", documentIds)
    .order("chunk_index", { ascending: true })
    .limit(160);

  if (error) throw new Error(`Could not load document extracts: ${error.message}`);

  const labels = new Map(documents.map((document) => [document.id, document.name] as const));
  const chunks = (data ?? []) as ChunkRow[];

  const parts: string[] = [];
  let length = 0;
  let truncated = false;

  for (const chunk of chunks) {
    const label = labels.get(chunk.document_id) ?? "Unnamed document";
    const page = chunk.page_number ? `, p.${chunk.page_number}` : "";
    const header = `--- DOCUMENT: ${label} (id=${chunk.document_id}${page}) ---\n`;
    const content = chunk.content.trim();
    if (!content) continue;

    if (length + header.length + content.length > maxChars) {
      truncated = true;
      break;
    }
    parts.push(`${header}${content}`);
    length += header.length + content.length;
  }

  return {
    matter,
    documents,
    allowedDocumentIds: documentIds,
    sourceText:
      parts.length > 0
        ? parts.join("\n\n")
        : "Documents are uploaded but no extractable text was found. Work only from the counsel summary.",
    sourceCount: parts.length,
    truncated,
  };
}

export function documentLabel(
  documents: DocumentRecord[],
  documentId: string | null,
): string | null {
  if (!documentId) return null;
  return documents.find((document) => document.id === documentId)?.name ?? null;
}
