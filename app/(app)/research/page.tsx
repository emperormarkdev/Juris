import type { Metadata } from "next";
import { BookOpen, FileSearch, ScanText, ShieldCheck } from "lucide-react";

import {
  VerificationBadge,
  verificationDescription,
} from "@/components/authorities/verification-badge";
import { PageHeader } from "@/components/common/page-header";
import { SampleDataBadge } from "@/components/common/sample-data-badge";
import { Badge } from "@/components/ui/badge";
import { requireSessionContext } from "@/lib/auth/guards";
import { getDefaultPack } from "@/lib/packs/registry";

export const metadata: Metadata = {
  title: "Research",
};

const STATUSES = ["verified", "unverified", "not_found"] as const;

const TOOLS = [
  {
    icon: FileSearch,
    title: "Authority search",
    description:
      "Semantic and keyword retrieval across statutes, sections and case law, scoped to the matter's jurisdiction.",
    phase: "Phase 5",
  },
  {
    icon: BookOpen,
    title: "Reading list",
    description:
      "Nigerian textbooks, journals and commentary, each with a note on why it is relevant to this matter.",
    phase: "Phase 5",
  },
  {
    icon: ScanText,
    title: "Citation checker",
    description:
      "Paste any passage. Each citation is parsed, checked against the pack and marked verified, unverified or not found.",
    phase: "Phase 5",
  },
];

export default async function ResearchPage() {
  await requireSessionContext();
  const pack = getDefaultPack();

  return (
    <div className="space-y-8">
      <PageHeader
        eyebrow="Research"
        title="Authorities, held to the record."
        description="Search, reading lists and citation checking arrive in Phase 5. The retrieval contract and jurisdiction guard are already in place."
      />

      <div className="grid gap-6 lg:grid-cols-[minmax(0,1.35fr)_minmax(20rem,0.8fr)]">
        <section
          aria-labelledby="verification-heading"
          className="border-border bg-card rounded-lg border"
        >
          <div className="border-border/80 flex items-start justify-between gap-4 border-b px-5 py-4">
            <div>
              <h2
                id="verification-heading"
                className="font-serif text-lg font-medium tracking-[-0.01em]"
              >
                Verification, at a glance
              </h2>
              <p className="text-muted-foreground mt-1 text-xs leading-relaxed">
                The same mark is used everywhere an authority appears.
              </p>
            </div>
            <ShieldCheck aria-hidden="true" className="text-accent size-5" strokeWidth={1.5} />
          </div>

          <ul className="divide-border/70 divide-y">
            {STATUSES.map((status) => (
              <li
                key={status}
                className="flex flex-col gap-3 px-5 py-5 sm:flex-row sm:items-start"
              >
                <div className="w-[6.75rem] shrink-0">
                  <VerificationBadge status={status} />
                </div>
                <p className="text-muted-foreground text-sm leading-relaxed">
                  {verificationDescription(status)}.
                  {status === "unverified"
                    ? " Unverified items remain visibly distinct and cannot enter a draft as fact."
                    : null}
                  {status === "not_found"
                    ? " The cited text is absent from the pack; it is never presented as authority."
                    : null}
                </p>
              </li>
            ))}
          </ul>
        </section>

        <aside className="space-y-6">
          <section className="border-border bg-card rounded-lg border p-5">
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="text-accent text-[0.6875rem] font-medium tracking-[0.14em] uppercase">
                  Provider
                </p>
                <h2 className="mt-1 font-serif text-lg font-medium tracking-[-0.01em]">
                  SampleProvider
                </h2>
              </div>
              <SampleDataBadge />
            </div>

            <dl className="border-border/70 mt-5 space-y-3 border-t pt-4 text-xs">
              <div className="flex items-center justify-between gap-4">
                <dt className="text-muted-foreground">Jurisdiction</dt>
                <dd className="font-medium">
                  {pack.manifest.name} · {pack.manifest.code}
                </dd>
              </div>
              <div className="flex items-center justify-between gap-4">
                <dt className="text-muted-foreground">Pack version</dt>
                <dd className="font-medium">{pack.manifest.version}</dd>
              </div>
              <div className="flex items-center justify-between gap-4">
                <dt className="text-muted-foreground">Authorities</dt>
                <dd className="font-medium">0 records</dd>
              </div>
              <div className="flex items-center justify-between gap-4">
                <dt className="text-muted-foreground">Readings</dt>
                <dd className="font-medium">0 records</dd>
              </div>
            </dl>

            <p className="border-border/70 text-muted-foreground mt-4 border-t pt-4 text-[0.6875rem] leading-relaxed">
              The provider is scoped to {pack.manifest.name}. A cross-jurisdiction record is
              rejected at the boundary, never silently returned.
            </p>
          </section>

          <section className="border-border bg-card rounded-lg border p-5">
            <p className="text-accent text-[0.6875rem] font-medium tracking-[0.14em] uppercase">
              Data honesty
            </p>
            <p className="text-muted-foreground mt-2 text-sm leading-relaxed">
              No case law or statutory text is bundled in this build. Only statute titles
              already supplied in the brief are registered as configuration. Citation patterns
              remain unconfirmed until Nigerian formats are checked.
            </p>
            <Badge variant="unverified" className="mt-4">
              Citation formats confirm_required
            </Badge>
          </section>
        </aside>
      </div>

      <section aria-labelledby="tools-heading">
        <h2
          id="tools-heading"
          className="mb-3 font-serif text-xl font-medium tracking-[-0.015em]"
        >
          Research tools
        </h2>
        <div className="grid gap-4 md:grid-cols-3">
          {TOOLS.map((tool) => {
            const Icon = tool.icon;
            return (
              <article
                key={tool.title}
                className="border-border bg-card flex flex-col rounded-lg border p-5"
              >
                <div className="flex items-start justify-between gap-3">
                  <Icon aria-hidden="true" className="text-accent size-5" strokeWidth={1.5} />
                  <Badge variant="outline">{tool.phase}</Badge>
                </div>
                <h3 className="mt-8 font-serif text-base font-medium">{tool.title}</h3>
                <p className="text-muted-foreground mt-2 text-sm leading-relaxed">
                  {tool.description}
                </p>
              </article>
            );
          })}
        </div>
      </section>
    </div>
  );
}
