import { RefreshCw } from "lucide-react";

import { generateStrategyAction } from "@/app/(app)/matters/actions";
import { SubmitButton } from "@/components/common/submit-button";
import { Badge } from "@/components/ui/badge";
import type { StrategyData, StrategyRecord } from "@/lib/db/types";
import { formatShortDate } from "@/lib/utils/dates";

export function StrategyPanel({
  matterId,
  strategy,
  canWrite,
  aiConfigured,
  hasSnapshot,
}: {
  matterId: string;
  strategy: StrategyRecord | null;
  canWrite: boolean;
  aiConfigured: boolean;
  hasSnapshot: boolean;
}) {
  const data = (strategy?.data ?? null) as StrategyData | null;

  return (
    <section className="border-border bg-card overflow-hidden rounded-md border">
      <div className="border-border flex flex-wrap items-center justify-between gap-3 border-b px-5 py-3.5">
        <div className="flex items-center gap-2">
          <h2 className="text-sm font-semibold tracking-[-0.01em]">Strategy</h2>
          {strategy ? <Badge variant="outline">{strategy.side}</Badge> : null}
        </div>
        {canWrite ? (
          <form action={generateStrategyAction.bind(null, matterId)}>
            <SubmitButton
              variant="outline"
              size="sm"
              pendingLabel="Building…"
              disabled={!aiConfigured || !hasSnapshot}
              title={
                !hasSnapshot
                  ? "Generate a case snapshot first"
                  : !aiConfigured
                    ? "Configure ANTHROPIC_API_KEY to enable analysis"
                    : undefined
              }
            >
              {strategy ? <RefreshCw aria-hidden="true" className="size-3.5" /> : null}
              {strategy ? "Rebuild" : "Build strategy"}
            </SubmitButton>
          </form>
        ) : null}
      </div>

      {!data ? (
        <div className="px-5 py-6">
          <p className="text-muted-foreground text-sm">
            {!hasSnapshot
              ? "Generate a case snapshot before building strategy."
              : aiConfigured
                ? "Build a case strategy from the snapshot and matter documents."
                : "Configure ANTHROPIC_API_KEY in .env.local to build strategy."}
          </p>
        </div>
      ) : (
        <div className="divide-border divide-y">
          <div className="px-5 py-4">
            <p className="text-muted-foreground text-xs font-medium">Case theory</p>
            <p className="mt-1.5 text-sm leading-relaxed">{data.caseTheory}</p>
          </div>

          <div className="grid sm:grid-cols-2 sm:divide-x">
            <ListBlock title="Strengths" items={data.keyStrengths} tone="verified" />
            <ListBlock title="Risks" items={data.keyRisks} tone="unverified" />
          </div>

          <div className="grid sm:grid-cols-2 sm:divide-x">
            <ListBlock title="Recommended actions" items={data.recommendedActions} />
            <ListBlock title="Research tasks" items={data.researchTasks} />
          </div>

          {data.settlementConsiderations.length > 0 ? (
            <ListBlock
              title="Settlement considerations"
              items={data.settlementConsiderations}
            />
          ) : null}

          <p className="text-muted-foreground px-5 py-2.5 text-xs">
            Generated {strategy ? formatShortDate(strategy.created_at) : ""}
            {strategy?.model ? ` · ${strategy.model}` : ""}
          </p>
        </div>
      )}
    </section>
  );
}

function ListBlock({
  title,
  items,
  tone,
}: {
  title: string;
  items: string[];
  tone?: "verified" | "unverified";
}) {
  const dot =
    tone === "verified"
      ? "bg-verified"
      : tone === "unverified"
        ? "bg-unverified"
        : "bg-muted-foreground";
  return (
    <div className="px-5 py-4">
      <p className="text-muted-foreground text-xs font-medium">{title}</p>
      <ul className="mt-2 space-y-1.5">
        {items.map((item) => (
          <li key={item} className="flex gap-2 text-sm leading-relaxed">
            <span aria-hidden="true" className={`mt-2 size-1 shrink-0 rounded-full ${dot}`} />
            <span>{item}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}
