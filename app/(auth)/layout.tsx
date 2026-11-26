import type { ReactNode } from "react";

import { Wordmark } from "@/components/brand/wordmark";
import { ThemeToggle } from "@/components/shell/theme-toggle";

export default function AuthLayout({ children }: { children: ReactNode }) {
  return (
    <div className="bg-background flex min-h-svh flex-col">
      <a href="#auth-content" className="skip-link">
        Skip to form
      </a>

      <header className="border-border flex h-16 items-center justify-between border-b px-5 sm:px-8">
        <Wordmark href="/" />
        <ThemeToggle />
      </header>

      <main
        id="auth-content"
        className="flex flex-1 items-center justify-center px-5 py-12 sm:px-8"
      >
        <div className="w-full max-w-[23rem]">{children}</div>
      </main>
    </div>
  );
}
