import { Download, FileText, Trash2, Upload } from "lucide-react";
import Link from "next/link";

import { deleteDocumentAction, uploadDocumentAction } from "@/app/(app)/matters/actions";
import { SubmitButton } from "@/components/common/submit-button";
import { Badge } from "@/components/ui/badge";
import { Select } from "@/components/ui/select";
import type { DocumentRecord } from "@/lib/db/types";
import { formatShortDate } from "@/lib/utils/dates";

function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

function statusVariant(status: DocumentRecord["status"]) {
  if (status === "ready") return "verified" as const;
  if (status === "failed") return "notfound" as const;
  return "unverified" as const;
}

export function DocumentPanel({
  matterId,
  documents,
  canWrite,
}: {
  matterId: string;
  documents: DocumentRecord[];
  canWrite: boolean;
}) {
  return (
    <section className="border-border bg-card overflow-hidden rounded-md border">
      <div className="border-border flex items-center justify-between gap-3 border-b px-5 py-3.5">
        <h2 className="text-sm font-semibold tracking-[-0.01em]">Documents</h2>
        <Badge variant="outline">{documents.length}</Badge>
      </div>

      {documents.length === 0 ? (
        <div className="px-5 py-6">
          <p className="text-muted-foreground text-sm">
            No documents uploaded. Add briefs, pleadings, or evidence.
          </p>
        </div>
      ) : (
        <ul className="divide-border divide-y">
          {documents.map((document) => (
            <li key={document.id} className="px-5 py-4">
              <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                <div className="flex min-w-0 items-start gap-3">
                  <span className="border-border bg-secondary/60 flex size-9 shrink-0 items-center justify-center rounded-sm border">
                    <FileText aria-hidden="true" className="text-muted-foreground size-4" />
                  </span>
                  <div className="min-w-0">
                    <p className="truncate text-sm font-medium">{document.name}</p>
                    <p className="text-muted-foreground mt-0.5 text-xs">
                      {document.doc_type} · {formatBytes(document.byte_size)}
                      {document.page_count ? ` · ${document.page_count} pages` : ""} ·{" "}
                      {formatShortDate(document.created_at)}
                    </p>
                    {document.extraction_error ? (
                      <p className="text-notfound mt-1 text-xs">{document.extraction_error}</p>
                    ) : null}
                  </div>
                </div>

                <div className="flex shrink-0 items-center gap-2 pl-12 sm:pl-0">
                  <Badge variant={statusVariant(document.status)}>{document.status}</Badge>
                  <Link
                    href={`/api/documents/${document.id}/download`}
                    className="border-border hover:bg-secondary/60 inline-flex size-8 items-center justify-center rounded-sm border transition-colors"
                    aria-label={`Download ${document.name}`}
                  >
                    <Download aria-hidden="true" className="size-3.5" />
                  </Link>
                  {canWrite ? (
                    <form action={deleteDocumentAction.bind(null, matterId, document.id)}>
                      <SubmitButton
                        variant="ghost"
                        size="icon-sm"
                        aria-label={`Delete ${document.name}`}
                        title="Delete document"
                      >
                        <Trash2 aria-hidden="true" className="size-3.5" />
                      </SubmitButton>
                    </form>
                  ) : null}
                </div>
              </div>
            </li>
          ))}
        </ul>
      )}

      {canWrite ? (
        <form
          action={uploadDocumentAction.bind(null, matterId)}
          className="border-border bg-secondary/20 grid gap-3 border-t px-5 py-4 sm:grid-cols-[minmax(0,1fr)_9rem_auto] sm:items-end"
        >
          <div className="space-y-1.5">
            <label htmlFor="file" className="text-xs font-medium">
              Upload a document
            </label>
            <input
              id="file"
              name="file"
              type="file"
              required
              accept=".pdf,.docx,.txt,.md,application/pdf,application/vnd.openxmlformats-officedocument.wordprocessingml.document,text/plain,text/markdown"
              className="border-input bg-background file:bg-secondary file:text-foreground h-10 w-full rounded-md border px-2 py-1.5 text-xs file:mr-3 file:rounded-sm file:border-0 file:px-2.5 file:py-1 file:text-xs file:font-medium"
            />
            <p className="text-muted-foreground text-[0.6875rem]">
              PDF, DOCX, TXT or Markdown · max 25 MB
            </p>
          </div>
          <div className="space-y-1.5">
            <label htmlFor="doc_type" className="text-xs font-medium">
              Type
            </label>
            <Select id="doc_type" name="doc_type" defaultValue="brief" className="h-10">
              <option value="brief">Brief</option>
              <option value="pleading">Pleading</option>
              <option value="evidence">Evidence</option>
              <option value="correspondence">Correspondence</option>
              <option value="other">Other</option>
            </Select>
          </div>
          <SubmitButton variant="outline" size="sm" pendingLabel="Extracting…">
            <Upload aria-hidden="true" className="size-3.5" />
            Upload
          </SubmitButton>
        </form>
      ) : null}
    </section>
  );
}
