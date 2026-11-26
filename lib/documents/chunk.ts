export interface TextChunk {
  chunk_index: number;
  page_number: null;
  content: string;
  char_start: number;
  char_end: number;
}

export function chunkDocumentText(input: string, size = 1800, overlap = 200): TextChunk[] {
  const text = input
    .replace(/\r\n/g, "\n")
    .replace(/[ \t]+\n/g, "\n")
    .trim();
  if (!text) return [];

  const chunks: TextChunk[] = [];
  let start = 0;
  let index = 0;

  while (start < text.length) {
    let end = Math.min(start + size, text.length);
    if (end < text.length) {
      const boundary = text.lastIndexOf("\n", end);
      if (boundary > start + Math.floor(size * 0.55)) end = boundary;
    }

    const content = text.slice(start, end).trim();
    if (content) {
      chunks.push({
        chunk_index: index,
        page_number: null,
        content,
        char_start: start,
        char_end: end,
      });
      index += 1;
    }

    if (end >= text.length) break;
    start = Math.max(end - overlap, start + 1);
  }

  return chunks;
}
