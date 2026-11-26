import type { Metadata } from "next";

import { ForgotPasswordForm } from "@/components/auth/forgot-password-form";

export const metadata: Metadata = {
  title: "Reset password",
};

export default function ForgotPasswordPage() {
  return (
    <div>
      <header className="mb-6">
        <h1 className="text-2xl leading-tight font-semibold tracking-[-0.025em]">
          Reset password
        </h1>
        <p className="text-muted-foreground mt-1.5 text-sm">
          We&apos;ll send a reset link if an account exists for this email.
        </p>
      </header>

      <ForgotPasswordForm />
    </div>
  );
}
