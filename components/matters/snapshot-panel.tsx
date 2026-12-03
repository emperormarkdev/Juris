import { RefreshCw } from "lucide-react";

import { generateSnapshotAction } from "@/app/(app)/matters/actions";
import { SubmitButton } from "@/components/common/submit-button";
import { Badge } from "@/components/ui/badge";
import type { DocumentRecord, SnapshotRecord } from "@/lib/db/types";
import { formatShortDate } from "@/lib/utils/dates";

export function SnapshotPanel({
  matterId,
  snapshot,
  documents,
  canWrite,
  aiConfigured,
}: {
  matterId: string;
  snapshot: SnapshotRecord | null;
  documents: DocumentRecord[];
  canWrite: boolean;
  aiConfigured: boolean;
}) {
  const labels = new Map(documents.map((document) => [document.id, document.name] as const));

  return (
    <section className="border-border bg-card overflow-hidden rounded-md border">
      <div className="border-border flex flex-wrap items-center justify-between gap-3 border-b px-5 py-3.5">
        <div className="flex items-center gap-2">
          <h2 className="text-sm font-semibold tracking-[-0.01em]">Case snapshot</h2>
          {snapshot ? <Badge variant="outline">v{snapshot.version}</Badge> : null}
        </div>
        {canWrite ? (
          <form action={generateSnapshotAction.bind(null, matterId)}>
            <SubmitButton
              variant="outline"
              size="sm"
              pendingLabel="Generating…"
              disabled={!aiConfigured}
              title={aiConfigured ? undefined : "Configure your AI API key to enable analysis"}
            >
              {snapshot ? <RefreshCw aria-hidden="true" className="size-3.5" /> : null}
              {snapshot ? "Regenerate" : "Generate"}
            </SubmitButton>
          </form>
        ) : null}
      </div>

      {!snapshot ? (
        <div className="px-5 py-6">
          <p className="text-muted-foreground text-sm">
            {aiConfigured
              ? "Generate a structured summary of facts, parties, issues, and missing information from your brief."
              : "Configure your AI API key to generate case snapshots."}
          </p>
        </div>
      ) : (
        <div className="divide-border divide-y">
          <div className="px-5 py-4">
            <p className="text-muted-foreground text-xs font-medium">Summary</p>
            <p className="mt-1.5 text-sm leading-relaxed">{snapshot.data.caseSummary}</p>
            <p className="text-muted-foreground mt-2 text-xs leading-relaxed">
              {snapshot.data.proceduralPosture}
            </p>
          </div>

          {snapshot.data.parties.length > 0 ? (
            <div className="px-5 py-4">
              <p className="text-muted-foreground text-xs font-medium">Parties</p>
              <ul className="mt-2 grid gap-2 sm:grid-cols-2">
                {snapshot.data.parties.map((party, index) => (
                  <li key={`${party.name}-${index}`} className="text-sm">
                    <span className="font-medium">{party.name}</span>
                    <span className="text-muted-foreground"> — {party.role}</span>
                  </li>
                ))}
              </ul>
            </div>
          ) : null}

          <div className="px-5 py-4">
            <p className="text-muted-foreground text-xs font-medium">Key facts</p>
            <ul className="mt-2 space-y-2.5">
              {snapshot.data.keyFacts.map((item, index) => (
                <li
                  key={`${item.fact}-${index}`}
                  className="flex gap-2.5 text-sm leading-relaxed"
                >
                  <span className="text-muted-foreground mt-0.5 w-5 shrink-0 font-mono text-xs tabular-nums">
                    {String(index + 1).padStart(2, "0")}
                  </span>
                  <div>
                    <p>{item.fact}</p>
                    {item.sourceDocumentId ? (
                      <p className="text-muted-foreground mt-0.5 text-xs">
                        {labels.get(item.sourceDocumentId) ?? "Unknown document"}
                      </p>
                    ) : null}
                  </div>
                </li>
              ))}
            </ul>
          </div>

          <div className="grid gap-0 sm:grid-cols-2 sm:divide-x">
            <div className="px-5 py-4">
              <p className="text-muted-foreground text-xs font-medium">Issues</p>
              <ul className="mt-2 space-y-2 text-sm">
                {snapshot.data.issues.map((item, index) => (
                  <li key={`${item.issue}-${index}`}>
                    <p className="font-medium">{item.issue}</p>
                    <p className="text-muted-foreground mt-0.5 text-xs leading-relaxed">
                      {item.whyItMatters}
                    </p>
                  </li>
                ))}
              </ul>
            </div>
            <div className="px-5 py-4">
              <p className="text-muted-foreground text-xs font-medium">Missing information</p>
              <ul className="mt-2 space-y-1.5 text-sm">
                {snapshot.data.missingInformation.map((item) => (
                  <li key={item} className="flex gap-2">
                    <span
                      aria-hidden="true"
                      className="bg-unverified mt-2 size-1 shrink-0 rounded-full"
                    />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          <div className="text-muted-foreground px-5 py-2.5 text-xs">
            Generated {formatShortDate(snapshot.created_at)}
            {snapshot.model ? ` · ${snapshot.model}` : ""}
          </div>
        </div>
      )}
    </section>
  );
}
