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
      <header className="mb-6">
        <h1 className="text-2xl leading-tight font-semibold tracking-[-0.025em]">
          Create workspace
        </h1>
        <p className="text-muted-foreground mt-1.5 text-sm">
          Set up your firm account.
        </p>
      </header>

      {!configured ? (
        <div className="border-unverified-border bg-unverified-soft text-unverified mb-5 flex items-start gap-2.5 rounded-md border px-3.5 py-3 text-sm leading-relaxed">
          <AlertTriangle aria-hidden="true" className="mt-0.5 size-4 shrink-0" />
          <p>
            Supabase is not configured. Add your project URL and anon key to{" "}
            <code className="font-mono text-[0.8125rem]">.env.local</code>.
          </p>
        </div>
      ) : null}

      <SignUpForm />
    </div>
  );
}
