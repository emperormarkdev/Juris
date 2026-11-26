import { notFound } from "next/navigation";

import { PrintButton } from "@/components/drafts/print-button";
import { requireSessionContext } from "@/lib/auth/guards";
import { getDraftById, getDraftVersion, getMatterById } from "@/lib/db/queries/matters";
import { createSupabaseServerClient } from "@/lib/db/server";
import { formatLongDate } from "@/lib/utils/dates";

export const metadata = {
  title: "Print draft",
  robots: { index: false, follow: false },
};

export default async function PrintDraftPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const context = await requireSessionContext();
  const supabase = await createSupabaseServerClient();
  const draft = await getDraftById(supabase, context.firm.id, id);
  if (!draft) notFound();

  const [version, matter] = await Promise.all([
    getDraftVersion(supabase, draft.id),
    getMatterById(supabase, context.firm.id, draft.matter_id),
  ]);
  if (!version) notFound();

  return (
    <div className="min-h-svh bg-white px-6 py-8 text-black print:px-0 print:py-0">
      <div className="mx-auto max-w-[46rem]">
        <div className="mb-8 flex items-center justify-between gap-4 print:hidden">
          <p className="text-xs text-neutral-500">
            {context.firm.name} · working draft · not final legal advice
          </p>
          <PrintButton />
        </div>

        <header className="mb-10 border-b border-neutral-300 pb-6 text-center">
          <p className="text-[0.6875rem] tracking-[0.16em] text-neutral-500 uppercase">
            {context.firm.name}
          </p>
          <h1 className="mt-3 font-serif text-2xl font-medium tracking-[-0.02em]">
            {draft.title}
          </h1>
          {matter ? (
            <p className="mt-2 text-xs text-neutral-600">
              {matter.title}
              {matter.suit_number ? ` · ${matter.suit_number}` : ""}
              {matter.court_name ? ` · ${matter.court_name}` : ""}
            </p>
          ) : null}
          <p className="mt-1 text-[0.6875rem] text-neutral-500">
            Version {version.version} · {formatLongDate(version.created_at)}
          </p>
        </header>

        <article className="font-serif text-[0.9375rem] leading-[1.8] whitespace-pre-wrap">
          {version.plain_text || "This draft is empty."}
        </article>

        <footer className="mt-16 border-t border-neutral-300 pt-4 text-[0.6875rem] leading-relaxed text-neutral-500">
          Generated or edited in Juris. Every authority and date must be independently verified
          before filing or sending. Juris is an assistant, not a lawyer.
        </footer>
      </div>
    </div>
  );
}
