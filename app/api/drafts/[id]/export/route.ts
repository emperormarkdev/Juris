import { AlignmentType, Document, HeadingLevel, Packer, Paragraph, TextRun } from "docx";
import { NextResponse } from "next/server";

import { requireSessionContext } from "@/lib/auth/guards";
import { getDraftById, getDraftVersion } from "@/lib/db/queries/matters";
import { createSupabaseServerClient } from "@/lib/db/server";

export const runtime = "nodejs";

function safeDownloadName(title: string, extension: string): string {
  const base =
    title
      .replace(/[^a-zA-Z0-9 _-]+/g, "")
      .trim()
      .replace(/\s+/g, "-")
      .slice(0, 80) || "juris-draft";
  return `${base}.${extension}`;
}

function buildDocx(title: string, body: string): Document {
  const paragraphs: Paragraph[] = [
    new Paragraph({
      text: title,
      heading: HeadingLevel.TITLE,
      alignment: AlignmentType.CENTER,
      spacing: { after: 300 },
    }),
  ];

  for (const line of body.split("\n")) {
    const trimmed = line.trim();
    if (!trimmed) {
      paragraphs.push(new Paragraph({ text: "" }));
      continue;
    }
    const headingLike =
      trimmed === trimmed.toUpperCase() &&
      trimmed.length > 3 &&
      trimmed.length < 100 &&
      /^[A-Z0-9 &'’.,—–-]+$/.test(trimmed);
    paragraphs.push(
      new Paragraph({
        children: [new TextRun({ text: trimmed, bold: headingLike })],
        heading: headingLike ? HeadingLevel.HEADING_2 : undefined,
        spacing: { after: headingLike ? 140 : 80 },
        alignment: AlignmentType.JUSTIFIED,
      }),
    );
  }

  return new Document({ sections: [{ properties: {}, children: paragraphs }] });
}

export async function GET(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const context = await requireSessionContext();
  const { id } = await params;
  const format = new URL(request.url).searchParams.get("format") ?? "docx";
  const supabase = await createSupabaseServerClient();

  const draft = await getDraftById(supabase, context.firm.id, id);
  if (!draft) return new NextResponse("Draft not found.", { status: 404 });
  const version = await getDraftVersion(supabase, draft.id);
  if (!version) return new NextResponse("Draft has no saved version.", { status: 404 });

  if (format === "txt") {
    return new NextResponse(version.plain_text, {
      headers: {
        "content-type": "text/plain; charset=utf-8",
        "content-disposition": `attachment; filename="${safeDownloadName(draft.title, "txt")}"`,
      },
    });
  }

  if (format === "md") {
    const markdown = `${draft.title}\n${"=".repeat(Math.min(draft.title.length, 80))}\n\n${version.plain_text}\n`;
    return new NextResponse(markdown, {
      headers: {
        "content-type": "text/markdown; charset=utf-8",
        "content-disposition": `attachment; filename="${safeDownloadName(draft.title, "md")}"`,
      },
    });
  }

  const buffer = await Packer.toBuffer(buildDocx(draft.title, version.plain_text));
  return new NextResponse(new Uint8Array(buffer), {
    headers: {
      "content-type": "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
      "content-disposition": `attachment; filename="${safeDownloadName(draft.title, "docx")}"`,
    },
  });
}
