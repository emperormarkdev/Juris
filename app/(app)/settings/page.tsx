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
      <section className="border-border bg-card rounded-md border">
        <div className="border-border border-b px-5 py-3.5">
          <h2 className="text-sm font-semibold tracking-[-0.01em]">Profile</h2>
        </div>
        <div className="p-5">
          <ProfileForm defaultName={context.profile.full_name} />
        </div>
      </section>

      <aside>
        <section className="border-border bg-card rounded-md border p-5">
          <h2 className="text-sm font-semibold tracking-[-0.01em]">Account</h2>
          <dl className="mt-4 space-y-2.5 text-xs">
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
      </aside>
    </div>
  );
}
