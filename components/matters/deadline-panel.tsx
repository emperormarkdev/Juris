import { Check, ChevronDown, RotateCcw } from "lucide-react";

import {
  addDeadlineAction,
  generateDeadlinesAction,
  toggleDeadlineAction,
} from "@/app/(app)/matters/actions";
import { SubmitButton } from "@/components/common/submit-button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import type { DeadlineRecord } from "@/lib/db/types";
import { formatShortDate } from "@/lib/utils/dates";

export function DeadlinePanel({
  matterId,
  deadlines,
  canWrite,
  aiConfigured,
}: {
  matterId: string;
  deadlines: DeadlineRecord[];
  canWrite: boolean;
  aiConfigured: boolean;
}) {
  const today = new Date().toISOString().slice(0, 10);

  return (
    <section className="border-border bg-card overflow-hidden rounded-md border">
      <div className="border-border flex flex-wrap items-center justify-between gap-3 border-b px-5 py-3.5">
        <h2 className="text-sm font-semibold tracking-[-0.01em]">Deadlines</h2>
        {canWrite ? (
          <form action={generateDeadlinesAction.bind(null, matterId)}>
            <SubmitButton
              variant="outline"
              size="sm"
              pendingLabel="Extracting…"
              disabled={!aiConfigured}
              title={aiConfigured ? undefined : "Configure your AI API key to enable extraction"}
            >
              Extract dates
            </SubmitButton>
          </form>
        ) : null}
      </div>

      <ul className="divide-border divide-y">
        {deadlines.map((deadline) => {
          const overdue = deadline.status === "open" && deadline.due_date < today;
          return (
            <li
              key={deadline.id}
              className="flex items-center justify-between gap-3 px-5 py-3.5"
            >
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <p className="text-sm font-medium">{deadline.title}</p>
                  <Badge
                    variant={
                      deadline.status === "done"
                        ? "verified"
                        : overdue
                          ? "notfound"
                          : deadline.confidence === "weak"
                            ? "unverified"
                            : "outline"
                    }
                  >
                    {deadline.status === "done"
                      ? "done"
                      : overdue
                        ? "overdue"
                        : deadline.status}
                  </Badge>
                </div>
                <p className="text-muted-foreground mt-0.5 text-xs">
                  {formatShortDate(deadline.due_date)}
                  {deadline.basis ? ` · ${deadline.basis}` : ""}
                </p>
              </div>
              {canWrite ? (
                <form
                  action={toggleDeadlineAction.bind(
                    null,
                    matterId,
                    deadline.id,
                    deadline.status === "done" ? "open" : "done",
                  )}
                >
                  <SubmitButton variant="ghost" size="icon-sm" title="Toggle done">
                    {deadline.status === "done" ? (
                      <RotateCcw aria-hidden="true" className="size-3.5" />
                    ) : (
                      <Check aria-hidden="true" className="size-3.5" />
                    )}
                  </SubmitButton>
                </form>
              ) : null}
            </li>
          );
        })}
        {deadlines.length === 0 ? (
          <li className="text-muted-foreground px-5 py-5 text-sm">No deadlines recorded.</li>
        ) : null}
      </ul>

      {canWrite ? (
        <details className="border-border bg-secondary/20 group border-t">
          <summary className="text-muted-foreground hover:text-foreground flex cursor-pointer list-none items-center justify-between px-5 py-3 text-xs font-medium transition-colors">
            <span>Add deadline</span>
            <ChevronDown
              aria-hidden="true"
              className="size-3.5 transition-transform group-open:rotate-180"
            />
          </summary>
          <form
            action={addDeadlineAction.bind(null, matterId)}
            className="border-border space-y-2.5 border-t px-5 py-4"
          >
            <Input name="title" placeholder="Deadline title" required maxLength={160} />
            <div className="grid grid-cols-2 gap-2.5">
              <Input name="due_date" type="date" required aria-label="Due date" />
              <Select name="confidence" defaultValue="moderate" aria-label="Confidence">
                <option value="strong">Strong</option>
                <option value="moderate">Moderate</option>
                <option value="weak">Weak</option>
              </Select>
            </div>
            <Input name="basis" placeholder="Basis (optional)" maxLength={500} />
            <div className="flex justify-end">
              <SubmitButton size="sm" variant="outline" pendingLabel="Adding…">
                Add deadline
              </SubmitButton>
            </div>
          </form>
        </details>
      ) : null}
    </section>
  );
}
