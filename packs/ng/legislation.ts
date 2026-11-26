import type { LegislationDefinition } from "@/lib/packs/types";

/**
 * Titles only. No section text is included in Phase 1. Entries marked
 * "confirm_required" need a Nigerian lawyer to confirm the formal citation,
 * year or current status before they are used in generated material.
 */
export const ngLegislation = [
  {
    id: "ng-constitution-1999",
    title: "Constitution of the Federal Republic of Nigeria 1999 (as amended)",
    year: 1999,
    scope: "federal",
    status: "amended",
    verification: "confirmed",
  },
  {
    id: "ng-evidence-act-2011",
    title: "Evidence Act 2011",
    year: 2011,
    scope: "federal",
    status: "in_force",
    verification: "confirmed",
  },
  {
    id: "ng-acja-2015",
    title: "Administration of Criminal Justice Act 2015",
    year: 2015,
    scope: "federal",
    status: "in_force",
    verification: "confirmed",
    notes:
      "Applies in the FCT and in states that have adopted it. Many states have their own Administration of Criminal Justice Law.",
  },
  {
    id: "ng-criminal-code",
    title: "Criminal Code Act",
    year: null,
    scope: "state",
    status: "in_force",
    verification: "confirm_required",
    notes:
      "Applicable in southern states, subject to state adaptations. Confirm the applicable state law and edition.",
  },
  {
    id: "ng-penal-code",
    title: "Penal Code",
    year: null,
    scope: "state",
    status: "in_force",
    verification: "confirm_required",
    notes:
      "Applicable in northern states, subject to state adaptations. Confirm the applicable state law and edition.",
  },
  {
    id: "ng-cama-2020",
    title: "Companies and Allied Matters Act 2020",
    year: 2020,
    scope: "federal",
    status: "in_force",
    verification: "confirmed",
  },
  {
    id: "ng-land-use-act",
    title: "Land Use Act",
    year: 1978,
    scope: "federal",
    status: "in_force",
    verification: "confirmed",
  },
  {
    id: "ng-ndpa-2023",
    title: "Nigeria Data Protection Act 2023",
    year: 2023,
    scope: "federal",
    status: "in_force",
    verification: "confirmed",
  },
  {
    id: "ng-rpc",
    title: "Rules of Professional Conduct for Legal Practitioners",
    year: null,
    scope: "federal",
    status: "in_force",
    verification: "confirm_required",
    notes: "Confirm the current edition and commencement year before citing.",
  },
] satisfies LegislationDefinition[];
