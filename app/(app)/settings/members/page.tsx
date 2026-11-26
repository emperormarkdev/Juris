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
    <section className="border-border bg-card overflow-hidden rounded-md border">
      <div className="border-border flex flex-col gap-2 border-b px-5 py-3.5 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-sm font-semibold tracking-[-0.01em]">Firm members</h2>
          <p className="text-muted-foreground mt-0.5 text-xs">
            {members.length} {members.length === 1 ? "member" : "members"}
          </p>
        </div>
        <div className="text-muted-foreground flex items-center gap-1.5 text-xs">
          <Users aria-hidden="true" className="size-3.5" />
          Firm-wide access
        </div>
      </div>

      <ul className="divide-border divide-y">
        {members.map((member) => {
          const isSelf = member.id === context.profile.id;
          return (
            <li
              key={member.id}
              className="flex flex-col gap-3 px-5 py-3.5 sm:flex-row sm:items-center sm:justify-between"
            >
              <div className="flex min-w-0 items-start gap-3">
                <span className="border-border bg-secondary flex size-8 shrink-0 items-center justify-center rounded-full border text-xs font-medium">
                  {initials(member.full_name || member.email)}
                </span>
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <p className="truncate text-sm font-medium">
                      {member.full_name || "Unnamed member"}
                    </p>
                    {isSelf ? <Badge variant="default">You</Badge> : null}
                    {member.role === "owner" ? (
                      <Badge variant="outline">{ROLE_LABELS.owner}</Badge>
                    ) : null}
                  </div>
                  <p className="text-muted-foreground mt-0.5 truncate text-xs">
                    {member.email} · Joined {formatShortDate(member.created_at)}
                  </p>
                </div>
              </div>

              <div className="pl-11 sm:pl-0">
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
  );
}
