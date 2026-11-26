import type { Metadata } from "next";
import { Users } from "lucide-react";

import { MemberRoleForm } from "@/components/settings/member-role-form";
import { Badge } from "@/components/ui/badge";
import { requireSessionContext } from "@/lib/auth/guards";
import { listFirmMembers } from "@/lib/db/queries/firms";
import { createSupabaseServerClient } from "@/lib/db/server";
import { formatShortDate } from "@/lib/utils/dates";
import { initials } from "@/lib/utils/text";

export const metadata: Metadata = {
  title: "Members",
};

const ROLE_LABELS = {
  owner: "Owner",
  lawyer: "Lawyer",
  pupil: "Pupil / Assistant",
} as const;

export default async function MembersSettingsPage() {
  const context = await requireSessionContext();
  const supabase = await createSupabaseServerClient();
  const members = await listFirmMembers(supabase, context.firm.id);
  const isOwner = context.profile.role === "owner";

  return (
    <div className="space-y-6">
      <section className="border-border bg-card overflow-hidden rounded-lg border">
        <div className="border-border/80 flex flex-col gap-3 border-b px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="font-serif text-lg font-medium tracking-[-0.01em]">Firm members</h2>
            <p className="text-muted-foreground mt-1 text-xs">
              {members.length} {members.length === 1 ? "person" : "people"} can access this
              workspace.
            </p>
          </div>
          <div className="text-muted-foreground flex items-center gap-2 text-xs">
            <Users aria-hidden="true" className="size-3.5" />
            Firm-wide matter access
          </div>
        </div>

        <ul className="divide-border/70 divide-y">
          {members.map((member) => {
            const isSelf = member.id === context.profile.id;
            return (
              <li
                key={member.id}
                className="flex flex-col gap-4 px-5 py-4 sm:flex-row sm:items-center sm:justify-between"
              >
                <div className="flex min-w-0 items-start gap-3">
                  <span className="border-border bg-secondary/70 flex size-9 shrink-0 items-center justify-center rounded-full border font-serif text-xs font-medium">
                    {initials(member.full_name || member.email)}
                  </span>
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <p className="truncate text-sm font-medium">
                        {member.full_name || "Unnamed member"}
                      </p>
                      {isSelf ? <Badge variant="accent">You</Badge> : null}
                      {member.role === "owner" ? (
                        <Badge variant="outline">{ROLE_LABELS.owner}</Badge>
                      ) : null}
                    </div>
                    <p className="text-muted-foreground mt-0.5 truncate text-xs">
                      {member.email}
                    </p>
                    <p className="text-muted-foreground mt-1 text-[0.6875rem]">
                      Joined {formatShortDate(member.created_at)}
                    </p>
                  </div>
                </div>

                <div className="pl-12 sm:pl-0">
                  <MemberRoleForm
                    userId={member.id}
                    role={member.role}
                    canManage={isOwner && !isSelf}
                  />
                </div>
              </li>
            );
          })}
        </ul>
      </section>

      <div className="border-border rounded-lg border border-dashed px-5 py-4">
        <p className="text-muted-foreground text-xs leading-relaxed">
          Emailed invitations are deferred to a later phase. Add a second member manually using
          the steps in the README to test cross-firm isolation. Matter access is firm-wide for
          the MVP; per-matter access control is planned.
        </p>
      </div>
    </div>
  );
}
