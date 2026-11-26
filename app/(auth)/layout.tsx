import type { ReactNode } from "react";

import { Wordmark } from "@/components/brand/wordmark";

export default function AuthLayout({ children }: { children: ReactNode }) {
  return (
    <div className="min-h-svh lg:grid lg:grid-cols-[minmax(0,1fr)_minmax(0,0.92fr)]">
      <a href="#auth-content" className="skip-link">
        Skip to form
      </a>

      <aside className="bg-sidebar relative hidden overflow-hidden lg:flex lg:flex-col">
        <div className="flex items-center px-10 pt-9 pb-8">
          <Wordmark href="/" tone="paper" />
        </div>

        <div className="flex flex-1 flex-col justify-center px-10 pb-16 xl:px-16">
          <p className="text-accent mb-5 text-[0.6875rem] font-medium tracking-[0.18em] uppercase">
            Research, with the record in view
          </p>
          <h2 className="text-sidebar-foreground max-w-[29rem] font-serif text-[2.6rem] leading-[1.12] font-medium tracking-[-0.03em] xl:text-[3rem]">
            Careful reading.
            <br />
            Clearly sourced.
          </h2>
          <p className="text-sidebar-muted mt-6 max-w-[27rem] text-[0.9375rem] leading-[1.75] text-pretty">
            A private workspace for legal teams to analyse a brief, test a case theory and draft
            — with every authority traced back to the record.
          </p>

          <div className="mt-12 flex items-center gap-4">
            <span aria-hidden="true" className="bg-sidebar-border h-px w-10" />
            <p className="text-sidebar-muted text-[0.6875rem] tracking-[0.14em] uppercase">
              Nigeria · Foundation build
            </p>
          </div>
        </div>

        <div className="border-sidebar-border border-t px-10 py-5 xl:px-16">
          <p className="text-sidebar-muted/80 text-xs leading-relaxed">
            Juris is an assistant. It does not give final legal advice.
          </p>
        </div>
      </aside>

      <main id="auth-content" className="bg-background flex min-h-svh flex-col">
        <div className="flex items-center justify-between px-5 py-5 lg:hidden">
          <Wordmark href="/" />
        </div>

        <div className="flex flex-1 items-center justify-center px-5 pt-8 pb-16 sm:px-8 lg:px-12 lg:py-16">
          <div className="animate-fade w-full max-w-[27rem]">{children}</div>
        </div>

        <div className="px-5 pb-6 text-center lg:hidden">
          <p className="text-muted-foreground text-[0.6875rem] leading-relaxed">
            Juris is an assistant. It does not give final legal advice.
          </p>
        </div>
      </main>
    </div>
  );
}
