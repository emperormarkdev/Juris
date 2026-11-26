import type { Metadata } from "next";
import { ChevronRight, Plus, Search } from "lucide-react";
import Link from "next/link";

import { EmptyState } from "@/components/common/empty-state";
import { PageHeader } from "@/components/common/page-header";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { requireSessionContext } from "@/lib/auth/guards";
import { getRecentMatters } from "@/lib/db/queries/firms";
import { createSupabaseServerClient } from "@/lib/db/server";
import { cn } from "@/lib/utils/cn";
import { formatShortDate } from "@/lib/utils/dates";

export const metadata: Metadata = {
  title: "Matters",
};

function param(input: string | string[] | undefined): string {
  if (Array.isArray(input)) return input[0] ?? "";
  return input ?? "";
}

export default async function MattersPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const context = await requireSessionContext();
  const query = await searchParams;
  const statusFilter = param(query.status) || "all";
  const q = param(query.q).trim();

  const supabase = await createSupabaseServerClient();
  const matters = await getRecentMatters(supabase, context.firm.id, 100);

  const filtered = matters.filter((matter) => {
    if (statusFilter === "active" && matter.status !== "active") return false;
    if (statusFilter === "archived" && matter.status !== "archived") return false;
    if (q) {
      const needle = q.toLowerCase();
      const hay = [
        matter.title,
        matter.client_name ?? "",
        matter.court_name ?? "",
        matter.state_code,
        matter.suit_number ?? "",
      ]
        .join(" ")
        .toLowerCase();
      if (!hay.includes(needle)) return false;
    }
    return true;
  });

  const activeCount = matters.filter((m) => m.status === "active").length;
  const archivedCount = matters.filter((m) => m.status === "archived").length;

  return (
    <div className="space-y-6">
      <PageHeader
        title="Matters"
        description="Active and archived firm matters."
        actions={
          <Button size="sm" asChild>
            <Link href="/matters/new">
              <Plus aria-hidden="true" className="size-3.5" />
              New matter
            </Link>
          </Button>
        }
      />

      {matters.length > 0 ? (
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-1" role="tablist" aria-label="Filter by status">
            {[
              { id: "all", label: "All", count: matters.length },
              { id: "active", label: "Active", count: activeCount },
              { id: "archived", label: "Archived", count: archivedCount },
            ].map((tab) => {
              const selected = statusFilter === tab.id;
              const href =
                tab.id === "all"
                  ? q
                    ? `/matters?q=${encodeURIComponent(q)}`
                    : "/matters"
                  : `/matters?status=${tab.id}${q ? `&q=${encodeURIComponent(q)}` : ""}`;
              return (
                <Link
                  key={tab.id}
                  href={href}
                  role="tab"
                  aria-selected={selected}
                  className={cn(
                    "inline-flex items-center gap-1.5 rounded-md px-2.5 py-1.5 text-xs font-medium transition-colors",
                    selected
                      ? "bg-secondary text-foreground"
                      : "text-muted-foreground hover:bg-secondary/60 hover:text-foreground",
                  )}
                >
                  <span>{tab.label}</span>
                  <span className="text-muted-foreground tabular-nums">{tab.count}</span>
                </Link>
              );
            })}
          </div>

          <form method="get" className="flex items-center gap-2">
            {statusFilter !== "all" ? (
              <input type="hidden" name="status" value={statusFilter} />
            ) : null}
            <div className="relative w-full sm:w-64">
              <Search
                aria-hidden="true"
                className="text-muted-foreground pointer-events-none absolute top-1/2 left-2.5 size-3.5 -translate-y-1/2"
              />
              <Input
                name="q"
                defaultValue={q}
                placeholder="Filter matters…"
                aria-label="Filter matters"
                className="h-8 pl-8 text-xs"
              />
            </div>
            {q ? (
              <Link
                href={statusFilter === "all" ? "/matters" : `/matters?status=${statusFilter}`}
                className="text-muted-foreground hover:text-foreground text-xs"
              >
                Clear
              </Link>
            ) : null}
          </form>
        </div>
      ) : null}

      {matters.length === 0 ? (
        <EmptyState
          title="No matters yet"
          description="Create a matter to upload briefs, track deadlines, and draft filings."
          action={
            <Button variant="outline" size="sm" asChild>
              <Link href="/matters/new">Create matter</Link>
            </Button>
          }
        />
      ) : filtered.length === 0 ? (
        <EmptyState
          title="No matching matters"
          description="Try a different search term or status filter."
          action={
            <Button variant="outline" size="sm" asChild>
              <Link href="/matters">Reset filters</Link>
            </Button>
          }
        />
      ) : (
        <ul className="divide-border border-border bg-card divide-y overflow-hidden rounded-md border">
          {filtered.map((matter) => (
            <li key={matter.id}>
              <Link
                href={`/matters/${matter.id}`}
                className="hover:bg-secondary/40 flex items-center justify-between gap-4 px-5 py-4 transition-colors"
              >
                <div className="min-w-0">
                  <p className="truncate text-sm font-medium">{matter.title}</p>
                  <p className="text-muted-foreground mt-0.5 truncate text-xs">
                    {matter.client_name || "No client"} · {matter.state_code}
                    {matter.court_name ? ` · ${matter.court_name}` : ""} ·{" "}
                    {formatShortDate(matter.updated_at)}
                  </p>
                </div>
                <div className="flex shrink-0 items-center gap-2">
                  <Badge variant={matter.status === "active" ? "verified" : "outline"}>
                    {matter.matter_type}
                  </Badge>
                  <ChevronRight aria-hidden="true" className="text-muted-foreground size-4" />
                </div>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
