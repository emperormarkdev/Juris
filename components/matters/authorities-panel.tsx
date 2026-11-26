import Link from "next/link";

import { VerificationBadge } from "@/components/authorities/verification-badge";
import type { MatterAuthorityWithRecord } from "@/lib/db/queries/matters";

export function AuthoritiesPanel({
  matterId,
  authorities,
}: {
  matterId: string;
  authorities: MatterAuthorityWithRecord[];
}) {
  return (
    <section className="border-border bg-card overflow-hidden rounded-md border">
      <div className="border-border flex items-center justify-between gap-3 border-b px-5 py-3.5">
        <h2 className="text-sm font-semibold tracking-[-0.01em]">Authorities</h2>
        <span className="text-muted-foreground text-xs tabular-nums">{authorities.length}</span>
      </div>

      <ul className="divide-border divide-y">
        {authorities.map((entry) => (
          <li key={entry.id} className="px-5 py-3.5">
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0">
                <p className="text-sm font-medium">{entry.authority?.title ?? "Authority"}</p>
                <p className="text-muted-foreground mt-0.5 text-xs">
                  {entry.authority?.citation ?? "Citation unavailable"}
                </p>
                {entry.note ? (
                  <p className="text-muted-foreground mt-1 text-xs leading-relaxed">
                    {entry.note}
                  </p>
                ) : null}
              </div>
              <VerificationBadge status={entry.verification} />
            </div>
          </li>
        ))}
        {authorities.length === 0 ? (
          <li className="text-muted-foreground px-5 py-5 text-sm">No authorities attached.</li>
        ) : null}
      </ul>

      <div className="border-border border-t px-5 py-3">
        <Link
          href={`/research?matter=${matterId}`}
          className="text-foreground text-xs font-medium underline-offset-4 hover:underline"
        >
          Search authorities →
        </Link>
      </div>
    </section>
  );
}
