"use client";

import { Mail } from "lucide-react";
import Link from "next/link";
import { useActionState } from "react";

import { signUpAction } from "@/app/(auth)/actions";
import { FormMessage } from "@/components/auth/form-message";
import { PasswordInput } from "@/components/auth/password-input";
import { SubmitButton } from "@/components/common/submit-button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { EMPTY_FORM_STATE } from "@/lib/forms";

export function SignUpForm() {
  const [state, formAction] = useActionState(signUpAction, EMPTY_FORM_STATE);

  if (state.message) {
    return (
      <div className="space-y-5">
        <div className="border-border bg-card text-accent flex size-11 items-center justify-center rounded-md border">
          <Mail aria-hidden="true" className="size-5" strokeWidth={1.6} />
        </div>
        <div>
          <h2 className="font-serif text-2xl font-medium tracking-[-0.02em]">
            Check your inbox
          </h2>
          <p className="text-muted-foreground mt-2 text-sm leading-relaxed">{state.message}</p>
        </div>
        <Link
          href="/sign-in"
          className="border-border hover:bg-secondary/60 inline-flex h-10 items-center rounded-md border px-4 text-sm font-medium transition-colors"
        >
          Back to sign in
        </Link>
      </div>
    );
  }

  return (
    <form action={formAction} className="space-y-5">
      <FormMessage error={state.error} message={state.message} />

      <div className="space-y-2">
        <Label htmlFor="fullName">Full name</Label>
        <Input
          id="fullName"
          name="fullName"
          autoComplete="name"
          placeholder="Adaeze Okafor"
          required
        />
      </div>

      <div className="space-y-2">
        <Label htmlFor="email">Email address</Label>
        <Input
          id="email"
          name="email"
          type="email"
          autoComplete="email"
          placeholder="you@chambers.ng"
          required
        />
      </div>

      <div className="space-y-2">
        <Label htmlFor="password">Password</Label>
        <PasswordInput
          id="password"
          name="password"
          autoComplete="new-password"
          placeholder="At least 8 characters"
          minLength={8}
          required
        />
        <p className="text-muted-foreground text-xs leading-relaxed">
          Use 8–72 characters. A passphrase is easier to remember and harder to guess.
        </p>
      </div>

      <SubmitButton className="w-full" size="lg" pendingLabel="Creating account…">
        Create account
      </SubmitButton>

      <p className="text-muted-foreground pt-1 text-center text-sm">
        Already have an account?{" "}
        <Link
          href="/sign-in"
          className="text-foreground rounded-sm font-medium underline-offset-4 hover:underline"
        >
          Sign in
        </Link>
      </p>
    </form>
  );
}
