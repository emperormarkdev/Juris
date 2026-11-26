import type { Metadata } from "next";
import { AlertTriangle } from "lucide-react";

import { SignUpForm } from "@/components/auth/sign-up-form";
import { isSupabaseConfigured } from "@/lib/env";

export const metadata: Metadata = {
  title: "Create an account",
};

export default function SignUpPage() {
  const configured = isSupabaseConfigured();

  return (
    <div>
      <header className="mb-8">
        <p className="text-accent mb-2 text-[0.6875rem] font-medium tracking-[0.16em] uppercase">
          Begin
        </p>
        <h1 className="font-serif text-[2.15rem] leading-tight font-medium tracking-[-0.03em]">
          Create your workspace
        </h1>
        <p className="text-muted-foreground mt-3 text-sm leading-relaxed">
          Set up a private firm workspace. You will be its owner.
        </p>
      </header>

      {!configured ? (
        <div className="border-unverified-border bg-unverified-soft text-unverified mb-6 flex items-start gap-2.5 rounded-md border px-3.5 py-3 text-sm leading-relaxed">
          <AlertTriangle aria-hidden="true" className="mt-0.5 size-4 shrink-0" />
          <p>
            Supabase is not configured. Add your project URL and anon key to{" "}
            <code className="font-mono text-[0.8125rem]">.env.local</code> to enable account
            creation.
          </p>
        </div>
      ) : null}

      <SignUpForm />
    </div>
  );
}
