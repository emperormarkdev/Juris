import type { Metadata } from "next";

import { ForgotPasswordForm } from "@/components/auth/forgot-password-form";

export const metadata: Metadata = {
  title: "Reset your password",
};

export default function ForgotPasswordPage() {
  return (
    <div>
      <header className="mb-8">
        <p className="text-accent mb-2 text-[0.6875rem] font-medium tracking-[0.16em] uppercase">
          Account access
        </p>
        <h1 className="font-serif text-[2.15rem] leading-tight font-medium tracking-[-0.03em]">
          Reset your password
        </h1>
        <p className="text-muted-foreground mt-3 text-sm leading-relaxed">
          Enter the email address on your account. If it exists, we will send a reset link.
        </p>
      </header>

      <ForgotPasswordForm />
    </div>
  );
}
