import Link from "next/link";

import { Wordmark } from "@/components/brand/wordmark";

export default function NotFound() {
  return (
    <div className="bg-background flex min-h-svh flex-col">
      <header className="border-border flex h-16 items-center border-b px-5 sm:px-8">
        <Wordmark />
      </header>
      <main className="flex flex-1 items-center justify-center px-5 py-16">
        <div className="max-w-sm text-center">
          <p className="text-muted-foreground font-mono text-xs">404</p>
          <h1 className="mt-2 text-2xl font-semibold tracking-[-0.025em]">Page not found</h1>
          <p className="text-muted-foreground mt-2 text-sm leading-relaxed">
            The page does not exist or belongs to another workspace.
          </p>
          <Link
            href="/dashboard"
            className="bg-primary text-primary-foreground mt-6 inline-flex h-9 items-center rounded-md px-4 text-sm font-medium transition-opacity hover:opacity-90"
          >
            Back to dashboard
          </Link>
        </div>
      </main>
    </div>
  );
}
