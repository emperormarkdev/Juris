import type { Metadata } from "next";

import { ResetPasswordForm } from "@/components/auth/reset-password-form";

export const metadata: Metadata = {
  title: "Set a new password",
};

export default function ResetPasswordPage() {
  return (
    <div>
      <header className="mb-8">
        <p className="text-accent mb-2 text-[0.6875rem] font-medium tracking-[0.16em] uppercase">
          Account access
        </p>
        <h1 className="font-serif text-[2.15rem] leading-tight font-medium tracking-[-0.03em]">
          Set a new password
        </h1>
        <p className="text-muted-foreground mt-3 text-sm leading-relaxed">
          Choose a new password for your account. You will be signed in when it is saved.
        </p>
      </header>

      <ResetPasswordForm />
    </div>
  );
}
