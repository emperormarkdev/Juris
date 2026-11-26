import type { Metadata } from "next";

import { signOutAction } from "@/app/(auth)/actions";
import { CreateFirmForm } from "@/components/auth/create-firm-form";
import { Button } from "@/components/ui/button";
import { requireOnboardingContext } from "@/lib/auth/guards";

export const metadata: Metadata = {
  title: "Create your workspace",
};

export default async function OnboardingPage() {
  const context = await requireOnboardingContext();
  const firstName = context.profile?.full_name.trim().split(/\s+/)[0] || "there";

  return (
    <div>
      <div className="mb-8">
        <p className="text-accent mb-2 text-[0.6875rem] font-medium tracking-[0.16em] uppercase">
          One last step
        </p>
        <h1 className="font-serif text-[2.1rem] leading-[1.15] font-medium tracking-[-0.03em]">
          Welcome, {firstName}.
        </h1>
        <p className="text-muted-foreground mt-3 text-sm leading-relaxed text-pretty">
          Create the private workspace for your firm. The first matter intake flow arrives in
          the next phase; for now, this sets up your firm, owner role and jurisdiction.
        </p>
      </div>

      <div className="border-border bg-card rounded-lg border p-5 shadow-[0_1px_2px_rgba(23,35,58,0.04)] sm:p-6">
        <CreateFirmForm />
      </div>

      <div className="text-muted-foreground mt-6 flex items-center justify-between gap-4 text-xs">
        <p>Signed in as {context.profile?.email ?? context.user.email}</p>
        <form action={signOutAction}>
          <Button type="submit" variant="link" size="sm" className="text-xs">
            Sign out
          </Button>
        </form>
      </div>
    </div>
  );
}
