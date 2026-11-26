import type { Metadata } from "next";
import { Search } from "lucide-react";
import Link from "next/link";

import { attachAuthorityAction } from "@/app/(app)/research/actions";
import { VerificationBadge } from "@/components/authorities/verification-badge";
import { FlashMessage } from "@/components/common/flash-message";
import { PageHeader } from "@/components/common/page-header";
import { SampleDataBadge } from "@/components/common/sample-data-badge";
import { SubmitButton } from "@/components/common/submit-button";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { requireSessionContext } from "@/lib/auth/guards";
import { getMatterById } from "@/lib/db/queries/matters";
import { createSupabaseServerClient } from "@/lib/db/server";
import { createDatabaseLegalDataProvider } from "@/lib/legal-data/database-provider";
import type { AuthorityHit, CitationVerification } from "@/lib/legal-data/types";
import { getDefaultPack } from "@/lib/packs/registry";

export const metadata: Metadata = {
  title: "Research",
};

function value(input: string | string[] | undefined): string {
  if (Array.isArray(input)) return input[0] ?? "";
  return input ?? "";
}

export default async function ResearchPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const context = await requireSessionContext();
  const query = await searchParams;
  const q = value(query.q).trim();
  const citation = value(query.citation).trim();
  const kind = value(query.kind);
  const matterId = value(query.matter);
  const pack = getDefaultPack();
  const supabase = await createSupabaseServerClient();
  const provider = createDatabaseLegalDataProvider(supabase, pack.manifest.code);

  const matter = matterId ? await getMatterById(supabase, context.firm.id, matterId) : null;

  let hits: AuthorityHit[] = [];
  let readings: Awaited<ReturnType<typeof provider.listReadings>> = [];
  let verification: CitationVerification | null = null;

  try {
    [hits, readings, verification] = await Promise.all([
      q
        ? provider.searchAuthorities({
            text: q,
            kinds: kind ? [kind as "statute" | "case" | "rule" | "regulation"] : undefined,
            limit: 20,
          })
        : Promise.resolve([]),
      provider.listReadings(),
      citation ? provider.verifyCitation(citation) : Promise.resolve(null),
    ]);
  } catch {
    hits = [];
    readings = [];
    verification = null;
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="Research"
        description={`Authority search and citation checks · ${pack.manifest.name}`}
      />

      <FlashMessage error={value(query.error)} notice={value(query.notice)} />

      {matter ? (
        <div className="border-border bg-secondary/40 flex flex-wrap items-center justify-between gap-3 rounded-md border px-4 py-2.5">
          <p className="text-xs">
            Attaching to <span className="font-medium">{matter.title}</span>
          </p>
          <Link
            href={`/matters/${matter.id}`}
            className="text-foreground text-xs font-medium underline-offset-4 hover:underline"
          >
            Back to matter
          </Link>
        </div>
      ) : null}

      <div className="grid gap-6 xl:grid-cols-[minmax(0,1.35fr)_minmax(19rem,0.65fr)]">
        <div className="space-y-6">
          <section className="border-border bg-card overflow-hidden rounded-md border">
            <div className="border-border border-b px-5 py-3.5">
              <h2 className="text-sm font-semibold tracking-[-0.01em]">Authority search</h2>
            </div>

            <form
              method="get"
              className="border-border grid gap-3 border-b px-5 py-4 sm:grid-cols-[minmax(0,1fr)_9rem_auto]"
            >
              {matterId ? <input type="hidden" name="matter" value={matterId} /> : null}
              {citation ? <input type="hidden" name="citation" value={citation} /> : null}
              <Input
                name="q"
                defaultValue={q}
                placeholder="Search title, citation, or topic"
                aria-label="Authority search"
              />
              <Select name="kind" defaultValue={kind} aria-label="Authority kind">
                <option value="">All kinds</option>
                <option value="statute">Statute</option>
                <option value="case">Case</option>
                <option value="rule">Rule</option>
                <option value="regulation">Regulation</option>
              </Select>
              <div className="flex items-center gap-2">
                <Button type="submit" size="sm">
                  <Search aria-hidden="true" className="size-3.5" />
                  Search
                </Button>
                {q || kind ? (
                  <Link
                    href={
                      matterId || citation
                        ? `/research?${new URLSearchParams({
                            ...(matterId ? { matter: matterId } : {}),
                            ...(citation ? { citation } : {}),
                          }).toString()}`
                        : "/research"
                    }
                    className="text-muted-foreground hover:text-foreground text-xs"
                  >
                    Clear
                  </Link>
                ) : null}
              </div>
            </form>

            <div>
              {q ? (
                hits.length > 0 ? (
                  <ul className="divide-border divide-y">
                    {hits.map((hit) => (
                      <li key={`${hit.authority.id}-${hit.matchedVia}`} className="px-5 py-4">
                        <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                          <div className="min-w-0">
                            <div className="flex flex-wrap items-center gap-2">
                              <p className="text-sm font-medium">{hit.authority.title}</p>
                              <Badge variant="outline">{hit.authority.kind}</Badge>
                              {hit.authority.isSample ? <SampleDataBadge /> : null}
                            </div>
                            <p className="text-muted-foreground mt-1 text-xs">
                              {hit.authority.citation}
                              {hit.authority.courtName ? ` · ${hit.authority.courtName}` : ""}
                              {hit.authority.year ? ` · ${hit.authority.year}` : ""}
                            </p>
                            <p className="text-muted-foreground mt-1 text-xs">
                              {hit.whyRelevant}
                            </p>
                          </div>
                          {matter ? (
                            <form
                              action={attachAuthorityAction.bind(
                                null,
                                matter.id,
                                hit.authority.id,
                              )}
                            >
                              <SubmitButton
                                variant="outline"
                                size="sm"
                                pendingLabel="Attaching…"
                              >
                                Attach
                              </SubmitButton>
                            </form>
                          ) : null}
                        </div>
                      </li>
                    ))}
                  </ul>
                ) : (
                  <div className="px-5 py-6">
                    <p className="text-muted-foreground text-sm">
                      No matching records in the active jurisdiction pack.
                    </p>
                  </div>
                )
              ) : (
                <div className="px-5 py-6">
                  <p className="text-muted-foreground text-sm">
                    Enter a query to search statutes, cases, and rules.
                  </p>
                </div>
              )}
            </div>
          </section>

          <section className="border-border bg-card overflow-hidden rounded-md border">
            <div className="border-border border-b px-5 py-3.5">
              <h2 className="text-sm font-semibold tracking-[-0.01em]">Reading list</h2>
            </div>
            {readings.length === 0 ? (
              <p className="text-muted-foreground px-5 py-6 text-sm">
                No reading records available.
              </p>
            ) : (
              <ul className="divide-border divide-y">
                {readings.map((reading) => (
                  <li key={reading.id} className="px-5 py-4">
                    <div className="flex flex-wrap items-center gap-2">
                      <p className="text-sm font-medium">{reading.title}</p>
                      {reading.isSample ? <SampleDataBadge /> : null}
                    </div>
                    <p className="text-muted-foreground mt-1 text-xs">
                      {reading.author} · {reading.kind} · {reading.year ?? "Undated"}
                    </p>
                    <p className="text-muted-foreground mt-1.5 text-xs leading-relaxed">
                      {reading.relevanceNote}
                    </p>
                  </li>
                ))}
              </ul>
            )}
          </section>
        </div>

        <aside>
          <section className="border-border bg-card overflow-hidden rounded-md border">
            <div className="border-border border-b px-5 py-3.5">
              <h2 className="text-sm font-semibold tracking-[-0.01em]">Citation checker</h2>
            </div>

            <form method="get" className="border-border space-y-2.5 border-b px-5 py-4">
              {matterId ? <input type="hidden" name="matter" value={matterId} /> : null}
              {q ? <input type="hidden" name="q" value={q} /> : null}
              {kind ? <input type="hidden" name="kind" value={kind} /> : null}
              <Input
                name="citation"
                defaultValue={citation}
                placeholder="Paste a citation"
                aria-label="Citation"
              />
              <div className="flex items-center gap-3">
                <SubmitButton size="sm" variant="outline" pendingLabel="Checking…">
                  Check citation
                </SubmitButton>
                {citation ? (
                  <Link
                    href={
                      matterId || q || kind
                        ? `/research?${new URLSearchParams({
                            ...(matterId ? { matter: matterId } : {}),
                            ...(q ? { q } : {}),
                            ...(kind ? { kind } : {}),
                          }).toString()}`
                        : "/research"
                    }
                    className="text-muted-foreground hover:text-foreground text-xs"
                  >
                    Clear
                  </Link>
                ) : null}
              </div>
            </form>

            {verification ? (
              <div className="space-y-3 px-5 py-4">
                <div className="flex items-center justify-between gap-3">
                  <p className="text-xs font-medium break-all">{verification.input}</p>
                  <VerificationBadge status={verification.status} />
                </div>
                <p className="text-muted-foreground text-xs leading-relaxed">
                  {verification.reason}
                </p>
                {verification.candidates.length > 0 ? (
                  <ul className="border-border space-y-2 border-t pt-3">
                    {verification.candidates.map((candidate) => (
                      <li key={candidate.authorityId} className="text-xs">
                        <p className="font-medium">{candidate.title}</p>
                        <p className="text-muted-foreground">{candidate.citation}</p>
                      </li>
                    ))}
                  </ul>
                ) : null}
              </div>
            ) : (
              <p className="text-muted-foreground px-5 py-5 text-xs leading-relaxed">
                Check whether a citation resolves to a record in the active pack.
              </p>
            )}
          </section>
        </aside>
      </div>
    </div>
  );
}
