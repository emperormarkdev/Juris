import { describe, expect, it } from "vitest";

import { chunkDocumentText } from "@/lib/documents/chunk";

describe("document chunking", () => {
  it("returns no chunks for empty or whitespace-only text", () => {
    expect(chunkDocumentText("")).toEqual([]);
    expect(chunkDocumentText("  \n\t\n ")).toEqual([]);
  });

  it("keeps short text in a single chunk", () => {
    const chunks = chunkDocumentText("A short brief with one paragraph.");
    expect(chunks).toHaveLength(1);
    expect(chunks[0]?.content).toBe("A short brief with one paragraph.");
    expect(chunks[0]?.chunk_index).toBe(0);
  });

  it("splits long text on paragraph boundaries with overlap", () => {
    const paragraph = "This is a paragraph of facts for the case.\n";
    const chunks = chunkDocumentText(paragraph.repeat(120), 600, 100);

    expect(chunks.length).toBeGreaterThan(1);
    expect(chunks.every((chunk) => chunk.content.length <= 600)).toBe(true);
    expect(chunks.map((chunk) => chunk.chunk_index)).toEqual(chunks.map((_, index) => index));
    for (let index = 1; index < chunks.length; index += 1) {
      expect(chunks[index]!.char_start).toBeLessThan(chunks[index - 1]!.char_end);
    }
  });
});
