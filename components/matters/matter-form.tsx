"use client";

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
    <form action={formAction} className="space-y-6">
      <FormMessage error={state.error} message={state.message} />

      <div className="grid gap-5 sm:grid-cols-2">
        <div className="space-y-2 sm:col-span-2">
          <Label htmlFor="title">Matter title</Label>
          <Input
            id="title"
            name="title"
            required
            maxLength={240}
            placeholder="Ejike v. Anchor Logistics Ltd"
          />
        </div>

        <div className="space-y-2">
          <Label htmlFor="client_name">Client name</Label>
          <Input id="client_name" name="client_name" maxLength={160} placeholder="Optional" />
        </div>

        <div className="space-y-2">
          <Label htmlFor="suit_number">Suit number</Label>
          <Input id="suit_number" name="suit_number" maxLength={120} placeholder="Optional" />
        </div>

        <div className="space-y-2">
          <Label htmlFor="matter_type">Matter type</Label>
          <Select
            id="matter_type"
            name="matter_type"
            value={matterType}
            onChange={(event) => setMatterType(event.target.value)}
          >
            <option value="civil">Civil</option>
            <option value="criminal">Criminal</option>
            <option value="commercial">Commercial</option>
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

        {matterType === "criminal" ? (
          <div className="space-y-2 sm:col-span-2">
            <Label htmlFor="criminal_law_regime">Criminal law regime</Label>
            <Select
              id="criminal_law_regime"
              name="criminal_law_regime"
              defaultValue="not_applicable"
              required
            >
              <option value="not_applicable">Choose a regime</option>
              <option value="criminal_code">Criminal Code</option>
              <option value="penal_code">Penal Code</option>
              <option value="other_state_code">Other state code</option>
            </Select>
            <p className="text-muted-foreground text-xs leading-relaxed">
              Juris keeps the Criminal Code and Penal Code separate. Analysis will not mix them.
            </p>
          </div>
        ) : (
          <input type="hidden" name="criminal_law_regime" value="not_applicable" />
        )}

        <div className="space-y-2">
          <Label htmlFor="state_code">State</Label>
          <Select id="state_code" name="state_code" defaultValue="Lagos">
            {states.map((state) => (
              <option key={state} value={state}>
                {state}
              </option>
            ))}
          </Select>
        </div>

        <div className="space-y-2">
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

        <div className="space-y-2 sm:col-span-2">
          <Label htmlFor="brief_summary">Short brief</Label>
          <Textarea
            id="brief_summary"
            name="brief_summary"
            rows={5}
            maxLength={30_000}
            placeholder="The instructions, key dates and what the client needs. Documents can be uploaded after the matter is created."
          />
        </div>
      </div>

      <SubmitButton pendingLabel="Creating matter…">Create matter</SubmitButton>
    </form>
  );
}
