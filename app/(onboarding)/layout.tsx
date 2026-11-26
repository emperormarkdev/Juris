import type { ReactNode } from "react";

import { Wordmark } from "@/components/brand/wordmark";

export default function OnboardingLayout({ children }: { children: ReactNode }) {
  return (
    <div className="bg-background flex min-h-svh flex-col">
      <a href="#onboarding-content" className="skip-link">
        Skip to content
      </a>
      <header className="border-border/70 flex items-center justify-between border-b px-5 py-5 sm:px-8">
        <Wordmark href="/" />
        <p className="text-muted-foreground text-[0.6875rem] tracking-[0.14em] uppercase">
          Workspace setup
        </p>
      </header>

      <main
        id="onboarding-content"
        className="flex flex-1 items-center justify-center px-5 py-12 sm:px-8"
      >
        <div className="animate-fade w-full max-w-[30rem]">{children}</div>
      </main>

      <footer className="px-5 pb-6 text-center">
        <p className="text-muted-foreground text-[0.6875rem] leading-relaxed">
          Juris is an assistant. It does not give final legal advice.
        </p>
      </footer>
    </div>
  );
}
