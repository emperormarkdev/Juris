import type { Metadata } from "next";

import { Badge } from "@/components/ui/badge";
import { requireSessionContext } from "@/lib/auth/guards";
import { getUsageSummary } from "@/lib/db/queries/matters";
import { createSupabaseServerClient } from "@/lib/db/server";
import { formatShortDate } from "@/lib/utils/dates";

export const metadata: Metadata = {
  title: "AI usage",
};

const FEATURE_LABELS: Record<string, string> = {
  snapshot: "Case snapshots",
  strategy: "Strategy",
  draft: "Drafting",
  citation_check: "Citation checks",
  opposing_counsel: "Opposing counsel",
  deadline_extract: "Deadline extraction",
};

export default async function UsageSettingsPage() {
  const context = await requireSessionContext();
  const supabase = await createSupabaseServerClient();
  const [usage, generations] = await Promise.all([
    getUsageSummary(supabase),
    supabase
      .from("ai_generations")
      .select("id,feature,status,model,input_tokens,output_tokens,latency_ms,created_at")
      .eq("firm_id", context.firm.id)
      .eq("user_id", context.profile.id)
      .order("created_at", { ascending: false })
      .limit(20),
  ]);

  return (
    <div className="grid gap-6 lg:grid-cols-[minmax(0,1.25fr)_minmax(19rem,0.75fr)]">
      <section className="border-border bg-card overflow-hidden rounded-md border">
        <div className="border-border border-b px-5 py-3.5">
          <h2 className="text-sm font-semibold tracking-[-0.01em]">Monthly usage</h2>
          <p className="text-muted-foreground mt-0.5 text-xs">
            Resets on the first of each month · Plan:{" "}
            <span className="capitalize">{context.firm.plan}</span>
          </p>
        </div>

        <ul className="divide-border divide-y">
          {usage.map((row) => {
            const percent =
              row.limit_value > 0
                ? Math.min(100, Math.round((row.used / row.limit_value) * 100))
                : 0;
            return (
              <li key={row.feature} className="px-5 py-3.5">
                <div className="flex items-center justify-between gap-3">
                  <p className="text-sm font-medium">
                    {FEATURE_LABELS[row.feature] ?? row.feature}
                  </p>
                  <p className="text-muted-foreground text-xs tabular-nums">
                    {row.used} / {row.limit_value}
                  </p>
                </div>
                <div className="bg-secondary mt-2 h-1.5 overflow-hidden rounded-full">
                  <div
                    className={
                      percent >= 90
                        ? "bg-notfound h-full rounded-full"
                        : percent >= 70
                          ? "bg-unverified h-full rounded-full"
                          : "bg-verified h-full rounded-full"
                    }
                    style={{ width: `${percent}%` }}
                  />
                </div>
              </li>
            );
          })}
          {usage.length === 0 ? (
            <li className="text-muted-foreground px-5 py-6 text-sm">
              Usage metrics are not available.
            </li>
          ) : null}
        </ul>
      </section>

      <aside>
        <section className="border-border bg-card overflow-hidden rounded-md border">
          <div className="border-border flex items-center justify-between gap-3 border-b px-5 py-3.5">
            <h2 className="text-sm font-semibold tracking-[-0.01em]">Recent runs</h2>
            <Badge variant="outline">Audit</Badge>
          </div>
          <ul className="divide-border divide-y">
            {(generations.data ?? []).map((generation) => (
              <li key={generation.id as string} className="px-5 py-3">
                <div className="flex items-center justify-between gap-3">
                  <p className="text-xs font-medium capitalize">
                    {(generation.feature as string).replaceAll("_", " ")}
                  </p>
                  <Badge
                    variant={
                      generation.status === "succeeded"
                        ? "verified"
                        : generation.status === "failed"
                          ? "notfound"
                          : "unverified"
                    }
                  >
                    {generation.status as string}
                  </Badge>
                </div>
                <p className="text-muted-foreground mt-1 text-xs">
                  {formatShortDate(generation.created_at as string)} ·{" "}
                  {generation.model as string}
                  {generation.latency_ms
                    ? ` · ${Math.round((generation.latency_ms as number) / 1000)}s`
                    : ""}
                </p>
              </li>
            ))}
            {(generations.data ?? []).length === 0 ? (
              <li className="text-muted-foreground px-5 py-5 text-xs">No runs recorded.</li>
            ) : null}
          </ul>
        </section>
      </aside>
    </div>
  );
}
