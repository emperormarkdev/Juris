import { RefreshCw } from "lucide-react";

import { generateOpposingAction } from "@/app/(app)/matters/actions";
import { SubmitButton } from "@/components/common/submit-button";
import type { OpposingCounselData, StrategyRecord } from "@/lib/db/types";

export function OpposingPanel({
  matterId,
  opposing,
  canWrite,
  aiConfigured,
  hasSnapshot,
}: {
  matterId: string;
  opposing: StrategyRecord | null;
  canWrite: boolean;
  aiConfigured: boolean;
  hasSnapshot: boolean;
}) {
  const data = (opposing?.data ?? null) as OpposingCounselData | null;

  return (
    <section className="border-border bg-card overflow-hidden rounded-md border">
      <div className="border-border flex flex-wrap items-center justify-between gap-3 border-b px-5 py-3.5">
        <h2 className="text-sm font-semibold tracking-[-0.01em]">Opposing counsel</h2>
        {canWrite ? (
          <form action={generateOpposingAction.bind(null, matterId)}>
            <SubmitButton
              variant="outline"
              size="sm"
              pendingLabel="Analysing…"
              disabled={!aiConfigured || !hasSnapshot}
              title={
                !hasSnapshot
                  ? "Generate a case snapshot first"
                  : !aiConfigured
                    ? "Configure ANTHROPIC_API_KEY to enable analysis"
                    : undefined
              }
            >
              {opposing ? <RefreshCw aria-hidden="true" className="size-3.5" /> : null}
              {opposing ? "Re-run" : "Analyse"}
            </SubmitButton>
          </form>
        ) : null}
      </div>

      {!data ? (
        <div className="px-5 py-6">
          <p className="text-muted-foreground text-sm">
            Test counter-arguments and evidence gaps once a case snapshot is generated.
          </p>
        </div>
      ) : (
        <div className="divide-border divide-y">
          <div className="px-5 py-4">
            <p className="text-muted-foreground text-xs font-medium">Arguments and responses</p>
            <ul className="mt-3 space-y-4">
              {data.arguments.map((item, index) => (
                <li key={`${item.argument}-${index}`} className="text-sm">
                  <p className="font-medium">{item.argument}</p>
                  <p className="text-muted-foreground mt-1 leading-relaxed">
                    Response: {item.response}
                  </p>
                </li>
              ))}
            </ul>
          </div>

          <div className="grid sm:grid-cols-2 sm:divide-x">
            <SimpleList title="Evidence gaps" items={data.evidenceGaps} />
            <SimpleList title="Questions for client" items={data.questionsForClient} />
          </div>
        </div>
      )}
    </section>
  );
}

function SimpleList({ title, items }: { title: string; items: string[] }) {
  return (
    <div className="px-5 py-4">
      <p className="text-muted-foreground text-xs font-medium">{title}</p>
      <ul className="mt-2 space-y-1.5 text-sm">
        {items.map((item) => (
          <li key={item} className="flex gap-2 leading-relaxed">
            <span
              aria-hidden="true"
              className="bg-muted-foreground mt-2 size-1 shrink-0 rounded-full"
            />
            <span>{item}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}
