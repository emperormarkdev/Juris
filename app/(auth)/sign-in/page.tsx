import type { Metadata } from "next";
import { AlertTriangle } from "lucide-react";

import { SignInForm } from "@/components/auth/sign-in-form";
import { safeNextPath } from "@/lib/auth/redirects";
import { isSupabaseConfigured } from "@/lib/env";

export const metadata: Metadata = {
  title: "Sign in",
};

interface SignInPageProps {
  searchParams: Promise<{ next?: string; error?: string }>;
}

export default async function SignInPage({ searchParams }: SignInPageProps) {
  const params = await searchParams;
  const configured = isSupabaseConfigured();
  const callbackFailed = params.error === "auth_callback_failed";

  return (
    <div>
      <header className="mb-6">
        <h1 className="text-2xl leading-tight font-semibold tracking-[-0.025em]">
          Sign in to Juris
        </h1>
        <p className="text-muted-foreground mt-1.5 text-sm">
          Enter your credentials to access your workspace.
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

      {callbackFailed ? (
        <div className="border-notfound-border bg-notfound-soft text-notfound mb-5 rounded-md border px-3.5 py-3 text-sm leading-relaxed">
          Sign-in link is invalid or expired. Request a new link.
        </div>
      ) : null}

      <SignInForm next={safeNextPath(params.next)} />
    </div>
  );
}
