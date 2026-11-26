import { ArrowRight, Fingerprint, LibraryBig, Scale, ShieldCheck } from "lucide-react";
import Link from "next/link";

import { Wordmark } from "@/components/brand/wordmark";
import { VerificationBadge } from "@/components/authorities/verification-badge";

const PRINCIPLES = [
  {
    icon: LibraryBig,
    title: "The record first",
    body: "Every authority begins as a record in a jurisdiction pack — not a sentence generated from memory.",
  },
  {
    icon: ShieldCheck,
    title: "Privilege by design",
    body: "Client documents are isolated per firm, private by default, and never used to train models.",
  },
  {
    icon: Scale,
    title: "Jurisdiction is structural",
    body: "Nigeria ships first as a pack. Court hierarchy, citation formats and procedure live in data, not the core.",
  },
];

export default function LandingPage() {
  return (
    <div className="bg-background min-h-svh">
      <header className="border-border/75 border-b">
        <div className="mx-auto flex h-20 w-full max-w-6xl items-center justify-between px-5 sm:px-8">
          <Wordmark />
          <nav aria-label="Account" className="flex items-center gap-2">
            <Link
              href="/sign-in"
              className="text-foreground/80 hover:text-foreground rounded-md px-3.5 py-2 text-sm font-medium transition-colors"
            >
              Sign in
            </Link>
            <Link
              href="/sign-up"
              className="bg-primary text-primary-foreground inline-flex h-9 items-center rounded-md px-4 text-sm font-medium transition-opacity hover:opacity-90"
            >
              Request access
            </Link>
          </nav>
        </div>
      </header>

      <main>
        <section className="mx-auto grid w-full max-w-6xl gap-12 px-5 pt-16 pb-20 sm:px-8 sm:pt-24 lg:grid-cols-[1.1fr_0.9fr] lg:items-center lg:gap-16 lg:pt-28">
          <div className="animate-rise">
            <p className="text-accent mb-5 flex items-center gap-3 text-[0.6875rem] font-medium tracking-[0.18em] uppercase">
              <span aria-hidden="true" className="bg-accent/60 h-px w-8" />
              For Nigerian legal teams
            </p>
            <h1 className="max-w-[39rem] font-serif text-[2.9rem] leading-[1.06] font-medium tracking-[-0.035em] sm:text-[3.6rem] lg:text-[4rem]">
              The reading room
              <br />
              before the courtroom.
            </h1>
            <p className="reading-measure text-muted-foreground mt-7 text-[1.0625rem] leading-[1.8] text-pretty">
              Juris reads the brief with you: building the case theory, finding the tension in
              the evidence, and pointing to authorities that are traced back to a record — never
              invented.
            </p>
            <div className="mt-9 flex flex-wrap items-center gap-3">
              <Link
                href="/sign-up"
                className="bg-primary text-primary-foreground inline-flex h-11 items-center gap-2 rounded-md px-5 text-sm font-medium transition-opacity hover:opacity-90"
              >
                Create a workspace
                <ArrowRight aria-hidden="true" className="size-4" />
              </Link>
              <Link
                href="/sign-in"
                className="border-border hover:bg-secondary/60 inline-flex h-11 items-center rounded-md border px-5 text-sm font-medium transition-colors"
              >
                Sign in
              </Link>
            </div>
            <p className="text-muted-foreground mt-5 text-xs leading-relaxed">
              An assistant for professional judgment. Not a substitute for it.
            </p>
          </div>

          <div className="animate-fade relative">
            <div className="border-border bg-card rounded-lg border p-6 shadow-[0_20px_60px_-30px_rgba(23,35,58,0.35)] sm:p-8">
              <div className="border-border/70 flex items-center justify-between border-b pb-5">
                <div>
                  <p className="text-muted-foreground text-[0.625rem] font-medium tracking-[0.14em] uppercase">
                    Authorities
                  </p>
                  <p className="mt-1 font-serif text-lg tracking-[-0.01em]">For the motion</p>
                </div>
                <Fingerprint
                  aria-hidden="true"
                  className="text-accent size-5"
                  strokeWidth={1.5}
                />
              </div>

              <div className="divide-border/70 divide-y">
                <div className="space-y-2 py-5">
                  <div className="flex items-start justify-between gap-3">
                    <p className="text-sm leading-snug font-medium">
                      Statute
                      <span className="text-muted-foreground font-normal"> · section</span>
                    </p>
                    <VerificationBadge status="verified" />
                  </div>
                  <p className="text-muted-foreground text-xs leading-relaxed">
                    Matched to a record in the jurisdiction pack, with the source one click
                    away.
                  </p>
                </div>

                <div className="space-y-2 py-5">
                  <div className="flex items-start justify-between gap-3">
                    <p className="text-sm leading-snug font-medium">
                      Case authority
                      <span className="text-muted-foreground font-normal"> · suggested</span>
                    </p>
                    <VerificationBadge status="unverified" />
                  </div>
                  <p className="text-muted-foreground text-xs leading-relaxed">
                    Suggested but not matched. It stays flagged and cannot enter a draft as
                    fact.
                  </p>
                </div>

                <div className="space-y-2 py-5">
                  <div className="flex items-start justify-between gap-3">
                    <p className="text-sm leading-snug font-medium">Reading list</p>
                    <span className="text-muted-foreground text-[0.625rem] tracking-[0.12em] uppercase">
                      Commentary
                    </span>
                  </div>
                  <p className="text-muted-foreground text-xs leading-relaxed">
                    Textbooks and journal material, with a note on why each one matters here.
                  </p>
                </div>
              </div>

              <div className="border-border/70 bg-background/50 text-muted-foreground mt-1 rounded-md border px-3 py-2 text-[0.625rem] tracking-[0.12em] uppercase">
                Interface preview · sample content
              </div>
            </div>
          </div>
        </section>

        <section aria-labelledby="principles-heading" className="border-border/75 border-t">
          <div className="mx-auto w-full max-w-6xl px-5 py-16 sm:px-8 sm:py-20">
            <div className="mb-10 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
              <div>
                <p className="text-accent mb-2 text-[0.6875rem] font-medium tracking-[0.16em] uppercase">
                  How it holds up
                </p>
                <h2
                  id="principles-heading"
                  className="font-serif text-[1.9rem] font-medium tracking-[-0.025em] sm:text-[2.2rem]"
                >
                  Built for sceptical readers.
                </h2>
              </div>
              <p className="text-muted-foreground max-w-sm text-sm leading-relaxed">
                Nothing is shown as more certain than it is. Confidence labels and verification
                states travel with every claim.
              </p>
            </div>

            <div className="border-border bg-border grid gap-px overflow-hidden rounded-lg border sm:grid-cols-3">
              {PRINCIPLES.map((principle) => {
                const Icon = principle.icon;
                return (
                  <article key={principle.title} className="bg-card p-6 sm:p-7">
                    <Icon
                      aria-hidden="true"
                      className="text-accent mb-8 size-5"
                      strokeWidth={1.5}
                    />
                    <h3 className="font-serif text-lg font-medium tracking-[-0.01em]">
                      {principle.title}
                    </h3>
                    <p className="text-muted-foreground mt-2.5 text-sm leading-relaxed">
                      {principle.body}
                    </p>
                  </article>
                );
              })}
            </div>
          </div>
        </section>

        <section className="border-border/75 border-t">
          <div className="mx-auto flex w-full max-w-6xl flex-col gap-5 px-5 py-10 sm:flex-row sm:items-center sm:justify-between sm:px-8">
            <p className="text-muted-foreground text-sm">
              Launching with a Nigeria jurisdiction pack. Other jurisdictions follow.
            </p>
            <p className="text-muted-foreground text-[0.6875rem] tracking-[0.14em] uppercase">
              Foundation build · Phase 1
            </p>
          </div>
        </section>
      </main>

      <footer className="border-border/75 border-t">
        <div className="text-muted-foreground mx-auto flex w-full max-w-6xl flex-col gap-3 px-5 py-7 text-xs sm:flex-row sm:items-center sm:justify-between sm:px-8">
          <p>Juris is an assistant, not a lawyer. It never gives final legal advice.</p>
          <p>© {new Date().getFullYear()} Juris</p>
        </div>
      </footer>
    </div>
  );
}
