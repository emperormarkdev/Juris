import type { Metadata } from "next";
import { ArrowLeft } from "lucide-react";
import Link from "next/link";

import { PageHeader } from "@/components/common/page-header";
import { MatterForm } from "@/components/matters/matter-form";
import { requireSessionContext } from "@/lib/auth/guards";
import { getDefaultPack } from "@/lib/packs/registry";

export const metadata: Metadata = {
  title: "New matter",
};

export default async function NewMatterPage() {
  const context = await requireSessionContext();
  const pack = getDefaultPack();

  if (context.profile.role === "pupil") {
    return (
      <div className="space-y-6">
        <PageHeader
          title="New matter"
          description="Pupils and assistants can read matters and add notes, but cannot create a new matter."
        />
        <Link
          href="/matters"
          className="text-accent text-sm underline-offset-4 hover:underline"
        >
          Back to matters
        </Link>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <Link
        href="/matters"
        className="text-muted-foreground hover:text-foreground inline-flex items-center gap-1.5 text-xs transition-colors"
      >
        <ArrowLeft aria-hidden="true" className="size-3.5" />
        Matters
      </Link>

      <PageHeader
        title="New matter"
        description="Set the jurisdiction and court details for this matter."
      />

      <section className="border-border bg-card rounded-md border p-5 sm:p-6">
        <MatterForm
          states={pack.manifest.supportedStates}
          courts={pack.courts.map((court) => ({
            id: court.id,
            name: court.name,
            level: court.level,
          }))}
        />
      </section>
    </div>
  );
}
