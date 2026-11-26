import type { CourtDefinition } from "@/lib/packs/types";

/**
 * Court ranks model relative authority, not the constitutional name of the
 * court. Binding descriptions are reviewed with the rest of the pack.
 *
 * Sharia and Customary Courts of Appeal are modelled without a state list
 * because establishment varies. They are not claimed to exist in every state.
 */
export const ngCourts = [
  {
    id: "ng-supreme-court",
    name: "Supreme Court of Nigeria",
    rank: 100,
    level: "apex",
    bindingLabel: "Binding on all courts in Nigeria",
    states: "all",
  },
  {
    id: "ng-court-of-appeal",
    name: "Court of Appeal",
    rank: 90,
    level: "appellate",
    bindingLabel: "Binding on all lower courts",
    states: "all",
  },
  {
    id: "ng-federal-high-court",
    name: "Federal High Court",
    rank: 70,
    level: "superior",
    bindingLabel: "Binding on lower courts; persuasive between co-ordinate courts",
    states: "all",
  },
  {
    id: "ng-state-high-court",
    name: "State High Court",
    rank: 70,
    level: "superior",
    bindingLabel: "Binding on lower courts in the state; persuasive elsewhere",
    states: "all",
  },
  {
    id: "ng-fct-high-court",
    name: "High Court of the Federal Capital Territory",
    rank: 70,
    level: "superior",
    bindingLabel: "Binding on lower courts in the FCT; persuasive elsewhere",
    states: ["FCT"],
  },
  {
    id: "ng-national-industrial-court",
    name: "National Industrial Court of Nigeria",
    rank: 70,
    level: "superior",
    bindingLabel: "Binding on lower courts; persuasive between co-ordinate courts",
    states: "all",
  },
  {
    id: "ng-sharia-court-of-appeal",
    name: "Sharia Court of Appeal",
    rank: 70,
    level: "superior",
    bindingLabel: "Binding within its jurisdiction where established",
    states: [],
    notes:
      "Establishment and territorial jurisdiction vary by state and the FCT. Confirm for the matter's state.",
  },
  {
    id: "ng-customary-court-of-appeal",
    name: "Customary Court of Appeal",
    rank: 70,
    level: "superior",
    bindingLabel: "Binding within its jurisdiction where established",
    states: [],
    notes:
      "Establishment and territorial jurisdiction vary by state and the FCT. Confirm for the matter's state.",
  },
  {
    id: "ng-magistrate-court",
    name: "Magistrate Court",
    rank: 30,
    level: "lower",
    bindingLabel: "Not binding on higher courts",
    states: [],
    notes: "Structure, nomenclature and limits vary by state.",
  },
  {
    id: "ng-district-court",
    name: "District Court",
    rank: 30,
    level: "lower",
    bindingLabel: "Not binding on higher courts",
    states: [],
    notes: "Structure, nomenclature and limits vary by state.",
  },
] satisfies CourtDefinition[];
