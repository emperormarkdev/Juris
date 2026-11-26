import type { Metadata } from "next";

import { ResetPasswordForm } from "@/components/auth/reset-password-form";

export const metadata: Metadata = {
  title: "Set new password",
};

export default function ResetPasswordPage() {
  return (
    <div>
      <header className="mb-6">
        <h1 className="text-2xl leading-tight font-semibold tracking-[-0.025em]">
          Set new password
        </h1>
        <p className="text-muted-foreground mt-1.5 text-sm">
          Choose a new password for your account.
        </p>
      </header>

      <ResetPasswordForm />
    </div>
  );
}
