"use client";

import { ChevronDown } from "lucide-react";
import { useActionState, useState } from "react";

import { createMatterAction } from "@/app/(app)/matters/actions";
import { FormMessage } from "@/components/auth/form-message";
import { SubmitButton } from "@/components/common/submit-button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { EMPTY_FORM_STATE } from "@/lib/forms";

interface CourtOption {
  id: string;
  name: string;
  level: string;
}

export function MatterForm({ states, courts }: { states: string[]; courts: CourtOption[] }) {
  const [state, formAction] = useActionState(createMatterAction, EMPTY_FORM_STATE);
  const [matterType, setMatterType] = useState("civil");

  return (
    <form action={formAction} className="space-y-5">
      <FormMessage error={state.error} message={state.message} />

      <div className="space-y-2">
        <Label htmlFor="title">Matter title</Label>
        <Input
          id="title"
          name="title"
          required
          maxLength={240}
          placeholder="e.g. Ejike v. Anchor Logistics Ltd"
        />
      </div>

      <div className="grid grid-cols-2 gap-3.5">
        <div className="space-y-2">
          <Label htmlFor="matter_type">Type</Label>
          <Select
            id="matter_type"
            name="matter_type"
            value={matterType}
            onChange={(event) => setMatterType(event.target.value)}
          >
            <option value="civil">Civil</option>
            <option value="commercial">Commercial</option>
            <option value="criminal">Criminal</option>
            <option value="land">Land</option>
            <option value="family">Family</option>
            <option value="other">Other</option>
          </Select>
        </div>

        <div className="space-y-2">
          <Label htmlFor="side">Acting for</Label>
          <Select id="side" name="side" defaultValue="claimant">
            <option value="claimant">Claimant</option>
            <option value="respondent">Respondent</option>
            <option value="defend">Defence</option>
            <option value="prosecute">Prosecution</option>
          </Select>
        </div>
      </div>

      {matterType === "criminal" ? (
        <div className="space-y-2">
          <Label htmlFor="criminal_law_regime">Criminal law regime</Label>
          <Select
            id="criminal_law_regime"
            name="criminal_law_regime"
            defaultValue="not_applicable"
            required
          >
            <option value="not_applicable">Select regime</option>
            <option value="criminal_code">Criminal Code (South)</option>
            <option value="penal_code">Penal Code (North)</option>
            <option value="other_state_code">Other state code</option>
          </Select>
        </div>
      ) : (
        <input type="hidden" name="criminal_law_regime" value="not_applicable" />
      )}

      <div className="space-y-2">
        <Label htmlFor="state_code">State</Label>
        <Select id="state_code" name="state_code" defaultValue="Lagos">
          {states.map((stateName) => (
            <option key={stateName} value={stateName}>
              {stateName}
            </option>
          ))}
        </Select>
      </div>

      <div className="space-y-2">
        <Label htmlFor="brief_summary">Case facts (optional)</Label>
        <Textarea
          id="brief_summary"
          name="brief_summary"
          rows={4}
          maxLength={30_000}
          placeholder="Paste the client's story or key facts here — or leave blank and upload documents next."
        />
      </div>

      <details className="border-border group rounded-md border">
        <summary className="text-muted-foreground hover:text-foreground flex cursor-pointer list-none items-center justify-between px-4 py-3 text-xs font-medium transition-colors">
          <span>Client name, court &amp; suit number (optional)</span>
          <ChevronDown
            aria-hidden="true"
            className="size-3.5 transition-transform group-open:rotate-180"
          />
        </summary>
        <div className="border-border grid gap-4 border-t p-4 sm:grid-cols-2">
          <div className="space-y-2">
            <Label htmlFor="client_name">Client name</Label>
            <Input id="client_name" name="client_name" maxLength={160} placeholder="Optional" />
          </div>
          <div className="space-y-2">
            <Label htmlFor="suit_number">Suit number</Label>
            <Input id="suit_number" name="suit_number" maxLength={120} placeholder="Optional" />
          </div>
          <div className="space-y-2 sm:col-span-2">
            <Label htmlFor="court_id">Court</Label>
            <Select id="court_id" name="court_id" defaultValue="">
              <option value="">Not assigned yet</option>
              {courts.map((court) => (
                <option key={court.id} value={court.id}>
                  {court.name}
                </option>
              ))}
            </Select>
          </div>
        </div>
      </details>

      <SubmitButton className="w-full sm:w-auto" pendingLabel="Creating matter…">
        Create matter
      </SubmitButton>
    </form>
  );
}
