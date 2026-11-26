import { ArrowRight } from "lucide-react";
import Link from "next/link";

import { VerificationBadge } from "@/components/authorities/verification-badge";
import { Wordmark } from "@/components/brand/wordmark";
import { ThemeToggle } from "@/components/shell/theme-toggle";

const PILLARS = [
  {
    index: "01",
    title: "Record-backed retrieval",
    body: "Authorities resolve against versioned jurisdiction packs rather than model memory.",
  },
  {
    index: "02",
    title: "Firm-isolated data",
    body: "Briefs, notes, and drafts are scoped to your workspace and excluded from model training.",
  },
  {
    index: "03",
    title: "Jurisdiction packs",
    body: "Court hierarchy, statutes, and citation rules live in structured data, starting with Nigeria.",
  },
] as const;

const VERIFICATION_STATES = [
  {
    status: "verified" as const,
    source: "Statute or reported decision",
    rule: "Matched to a record in the active pack with provenance attached.",
  },
  {
    status: "unverified" as const,
    source: "Suggested authority",
    rule: "Flagged for counsel review. Excluded from drafts as settled authority.",
  },
  {
    status: "not_found" as const,
    source: "Unresolved citation",
    rule: "Absent from the pack and marked explicitly before filing.",
  },
] as const;

export default function LandingPage() {
  return (
    <div className="bg-background text-foreground flex min-h-svh flex-col">
      <header className="border-border border-b">
        <div className="mx-auto flex h-16 w-full max-w-5xl items-center justify-between px-5 sm:px-8">
          <Wordmark />
          <nav aria-label="Account" className="flex items-center gap-1.5 sm:gap-2">
            <ThemeToggle />
            <Link
              href="/sign-in"
              className="text-muted-foreground hover:text-foreground rounded-md px-3 py-2 text-sm font-medium transition-colors"
            >
              Sign in
            </Link>
            <Link
              href="/sign-up"
              className="bg-primary text-primary-foreground inline-flex h-9 items-center rounded-md px-3.5 text-sm font-medium transition-opacity hover:opacity-90"
            >
              Create workspace
            </Link>
          </nav>
        </div>
      </header>

      <main className="flex-1">
        <section className="mx-auto w-full max-w-5xl px-5 pt-16 pb-16 sm:px-8 sm:pt-24 sm:pb-20">
          <div className="max-w-2xl">
            <h1 className="text-[2.25rem] leading-[1.08] font-semibold tracking-[-0.035em] sm:text-[3.25rem]">
              Legal research and drafting, traced to primary authority.
            </h1>
            <p className="reading-measure text-muted-foreground mt-5 text-base leading-[1.65] text-pretty">
              Analyse briefs, track deadlines, and draft submissions in a private workspace built
              for Nigerian legal teams.
            </p>
            <div className="mt-8 flex flex-wrap items-center gap-3">
              <Link
                href="/sign-up"
                className="bg-primary text-primary-foreground inline-flex h-10 items-center gap-2 rounded-md px-4 text-sm font-medium transition-opacity hover:opacity-90"
              >
                Create workspace
                <ArrowRight aria-hidden="true" className="size-4" />
              </Link>
              <Link
                href="/sign-in"
                className="border-border hover:bg-secondary inline-flex h-10 items-center rounded-md border px-4 text-sm font-medium transition-colors"
              >
                Sign in
              </Link>
            </div>
          </div>

          <div className="border-border mt-16 border-t pt-10 sm:mt-20">
            <h2 className="text-base font-semibold tracking-[-0.015em]">Verification states</h2>
            <div className="border-border mt-4 overflow-hidden rounded-md border">
              <ul className="divide-border divide-y">
                {VERIFICATION_STATES.map((item) => (
                  <li
                    key={item.status}
                    className="grid gap-2.5 px-4 py-3.5 sm:grid-cols-[8.5rem_14rem_minmax(0,1fr)] sm:items-baseline sm:gap-6 sm:px-5"
                  >
                    <div>
                      <VerificationBadge status={item.status} />
                    </div>
                    <p className="text-sm font-medium">{item.source}</p>
                    <p className="text-muted-foreground text-sm leading-relaxed">{item.rule}</p>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </section>

        <section aria-labelledby="principles-heading" className="border-border border-t">
          <div className="mx-auto w-full max-w-5xl px-5 py-16 sm:px-8 sm:py-20">
            <h2 id="principles-heading" className="text-base font-semibold tracking-[-0.015em]">
              Architecture
            </h2>

            <div className="mt-6 grid gap-8 sm:grid-cols-3">
              {PILLARS.map((pillar) => (
                <article key={pillar.index} className="border-border border-t pt-4">
                  <p className="text-muted-foreground font-mono text-xs">{pillar.index}</p>
                  <h3 className="mt-2.5 text-sm font-semibold tracking-[-0.01em]">
                    {pillar.title}
                  </h3>
                  <p className="text-muted-foreground mt-1.5 text-sm leading-relaxed text-pretty">
                    {pillar.body}
                  </p>
                </article>
              ))}
            </div>
          </div>
        </section>
      </main>

      <footer className="border-border border-t">
        <div className="text-muted-foreground mx-auto flex w-full max-w-5xl flex-col gap-2 px-5 py-6 text-xs sm:flex-row sm:items-center sm:justify-between sm:px-8">
          <p>Research and drafting software. Not legal counsel.</p>
          <p>© {new Date().getFullYear()} Juris</p>
        </div>
      </footer>
    </div>
  );
}
