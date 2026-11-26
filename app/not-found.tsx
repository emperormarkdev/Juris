import Link from "next/link";

import { Wordmark } from "@/components/brand/wordmark";

export default function NotFound() {
  return (
    <div className="bg-background flex min-h-svh flex-col">
      <header className="border-border/70 border-b px-5 py-5 sm:px-8">
        <Wordmark />
      </header>
      <main className="flex flex-1 items-center justify-center px-5 py-16">
        <div className="max-w-md text-center">
          <p className="text-accent text-[0.6875rem] font-medium tracking-[0.16em] uppercase">
            404
          </p>
          <h1 className="mt-3 font-serif text-[2.25rem] font-medium tracking-[-0.03em]">
            That page is not on the record.
          </h1>
          <p className="text-muted-foreground mt-3 text-sm leading-relaxed">
            The link may be out of date, or the page may belong to a workspace you cannot
            access.
          </p>
          <Link
            href="/dashboard"
            className="bg-primary text-primary-foreground mt-7 inline-flex h-10 items-center rounded-md px-4 text-sm font-medium transition-opacity hover:opacity-90"
          >
            Return to dashboard
          </Link>
        </div>
      </main>
    </div>
  );
}
