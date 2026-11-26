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
      <div className="mb-6">
        <h1 className="text-2xl leading-tight font-semibold tracking-[-0.025em]">
          Welcome, {firstName}
        </h1>
        <p className="text-muted-foreground mt-1.5 text-sm">
          Name your firm to finish setting up your workspace.
        </p>
      </div>

      <div className="border-border bg-card rounded-md border p-5 sm:p-6">
        <CreateFirmForm />
      </div>

      <div className="text-muted-foreground mt-5 flex items-center justify-between gap-4 text-xs">
        <p className="truncate">{context.profile?.email ?? context.user.email}</p>
        <form action={signOutAction}>
          <Button type="submit" variant="link" size="sm" className="h-auto p-0 text-xs">
            Sign out
          </Button>
        </form>
      </div>
    </div>
  );
}
