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
    // Do not log document contents. Next.js supplies only the error message and
    // digest here; error messages must not include privileged excerpts.
    console.error("Unhandled application error", error.digest ?? "no-digest");
  }, [error]);

  return (
    <div className="flex min-h-[60svh] items-center justify-center px-5 py-16">
      <div className="max-w-md text-center">
        <p className="text-notfound text-[0.6875rem] font-medium tracking-[0.16em] uppercase">
          Something went wrong
        </p>
        <h1 className="mt-3 font-serif text-[2rem] font-medium tracking-[-0.025em]">
          We could not complete that view.
        </h1>
        <p className="text-muted-foreground mt-3 text-sm leading-relaxed">
          Nothing was published or sent. Try the view again; if it keeps failing, check the
          Supabase configuration and server logs by error digest only.
        </p>
        <Button className="mt-7" size="sm" onClick={reset}>
          Try again
        </Button>
      </div>
    </div>
  );
}
