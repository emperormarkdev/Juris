import type { Metadata } from "next";

import { ProfileForm } from "@/components/settings/profile-form";
import { Badge } from "@/components/ui/badge";
import { requireSessionContext } from "@/lib/auth/guards";

export const metadata: Metadata = {
  title: "Profile",
};

const ROLE_LABELS = {
  owner: "Owner",
  lawyer: "Lawyer",
  pupil: "Pupil / Assistant",
} as const;

export default async function ProfileSettingsPage() {
  const context = await requireSessionContext();

  return (
    <div className="grid gap-6 lg:grid-cols-[minmax(0,1.35fr)_minmax(18rem,0.65fr)]">
      <section className="border-border bg-card rounded-lg border">
        <div className="border-border/80 border-b px-5 py-4">
          <h2 className="font-serif text-lg font-medium tracking-[-0.01em]">Your details</h2>
          <p className="text-muted-foreground mt-1 text-xs">
            Your name appears on notes, drafts and activity in this workspace.
          </p>
        </div>
        <div className="p-5">
          <ProfileForm defaultName={context.profile.full_name} />
        </div>
      </section>

      <aside className="space-y-4">
        <section className="border-border bg-card rounded-lg border p-5">
          <p className="text-muted-foreground text-[0.6875rem] font-medium tracking-[0.14em] uppercase">
            Account
          </p>
          <dl className="mt-4 space-y-3 text-xs">
            <div className="flex items-start justify-between gap-4">
              <dt className="text-muted-foreground">Email</dt>
              <dd className="max-w-[13rem] text-right font-medium break-all">
                {context.profile.email}
              </dd>
            </div>
            <div className="flex items-center justify-between gap-4">
              <dt className="text-muted-foreground">Role</dt>
              <dd>
                <Badge variant="outline">{ROLE_LABELS[context.profile.role]}</Badge>
              </dd>
            </div>
            <div className="flex items-center justify-between gap-4">
              <dt className="text-muted-foreground">Status</dt>
              <dd className="font-medium capitalize">{context.profile.status}</dd>
            </div>
          </dl>
        </section>

        <p className="text-muted-foreground px-1 text-[0.6875rem] leading-relaxed">
          Email changes and member invitations are not enabled in Phase 1.
        </p>
      </aside>
    </div>
  );
}
