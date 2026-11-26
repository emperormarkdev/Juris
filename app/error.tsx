"use client";

import { useEffect } from "react";

import { Button } from "@/components/ui/button";

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error("Unhandled application error", error.digest ?? "no-digest");
  }, [error]);

  return (
    <div className="flex min-h-[60svh] items-center justify-center px-5 py-16">
      <div className="max-w-sm text-center">
        <p className="text-notfound font-mono text-xs">Error</p>
        <h1 className="mt-2 text-2xl font-semibold tracking-[-0.025em]">Something went wrong</h1>
        <p className="text-muted-foreground mt-2 text-sm leading-relaxed">
          Try reloading the view. If the problem continues, check the server logs.
        </p>
        <Button className="mt-6" size="sm" onClick={reset}>
          Try again
        </Button>
      </div>
    </div>
  );
}
