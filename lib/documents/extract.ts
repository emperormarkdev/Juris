import "server-only";

import mammoth from "mammoth";
import { extractText, getDocumentProxy } from "unpdf";

import { chunkDocumentText, type TextChunk } from "@/lib/documents/chunk";

export { chunkDocumentText, type TextChunk };

export const MAX_DOCUMENT_BYTES = 25 * 1024 * 1024;

const TEXT_TYPES = new Set(["text/plain", "text/markdown", "text/csv"]);
const PDF_TYPE = "application/pdf";
const DOCX_TYPE = "application/vnd.openxmlformats-officedocument.wordprocessingml.document";

export interface ExtractedDocument {
  text: string;
  pageCount: number | null;
}

export function isSupportedDocument(mimeType: string, fileName: string): boolean {
  const lower = fileName.toLowerCase();
  return (
    TEXT_TYPES.has(mimeType) ||
    mimeType === PDF_TYPE ||
    mimeType === DOCX_TYPE ||
    lower.endsWith(".txt") ||
    lower.endsWith(".md") ||
    lower.endsWith(".pdf") ||
    lower.endsWith(".docx")
  );
}

export async function extractDocumentText(
  buffer: Buffer,
  mimeType: string,
  fileName: string,
): Promise<ExtractedDocument> {
  const lower = fileName.toLowerCase();

  if (TEXT_TYPES.has(mimeType) || lower.endsWith(".txt") || lower.endsWith(".md")) {
    return { text: buffer.toString("utf8"), pageCount: null };
  }

  if (mimeType === PDF_TYPE || lower.endsWith(".pdf")) {
    const pdf = await getDocumentProxy(new Uint8Array(buffer));
    const result = await extractText(pdf, { mergePages: true });
    return {
      text: Array.isArray(result.text) ? result.text.join("\n\n") : result.text,
      pageCount: result.totalPages,
    };
  }

  if (mimeType === DOCX_TYPE || lower.endsWith(".docx")) {
    const result = await mammoth.extractRawText({ buffer });
    return { text: result.value, pageCount: null };
  }

  throw new Error("Unsupported document type. Upload PDF, DOCX, TXT or Markdown.");
}

export async function sha256Hex(buffer: Buffer): Promise<string> {
  const digest = await crypto.subtle.digest("SHA-256", new Uint8Array(buffer));
  return Array.from(new Uint8Array(digest))
    .map((byte) => byte.toString(16).padStart(2, "0"))
    .join("");
}

export function safeFileName(name: string): string {
  const base = name.split(/[\\/]/).pop() || "document";
  return base.replace(/[^a-zA-Z0-9._-]+/g, "-").slice(0, 140) || "document";
}
