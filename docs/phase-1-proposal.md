# Juris — Phase 1 proposal

Status: **awaiting approval**. No application code has been written.

This document covers the folder structure, database schema, `LegalDataProvider` contract, jurisdiction-pack
contract, design foundation and the Phase 1 build plan. It also records the places where I am deliberately
not asserting Nigerian legal facts.

---

## 1. Decisions and principles carried into the build

1. **Core + packs.** Nigeria lives only in `/packs/ng` and in seed data rows. Core code knows about
   `jurisdiction`, `pack`, `court`, `binding level` and `citation format` as generic concepts.
2. **Authority identity crosses the AI boundary, not citation text.** The model may only return database
   authority IDs and short supporting quotes from retrieved text. The server resolves each ID again and
   re-checks the quote. A citation string produced by the model is never enough to mark anything Verified.
3. **Verification is a server-side state.** `verified | unverified | not_found` is computed by the legal-data
   layer. The model cannot set it, and no AI output is allowed to write it.
4. **Seed honesty.** Phase 1 seeds only:
   - the Nigeria jurisdiction record;
   - a config-only court hierarchy;
   - the names of the core statutes listed in the brief, with no section text;
   - no case law, no readings, no section bodies.
     Anything uncertain is flagged `sample: verify` in the pack and `source: sample` in the database.
5. **No legal data imports outside `/lib/legal-data`.** UI and server actions call the provider interface.
   Pack metadata (courts, citation formats, templates) is accessed through `/lib/packs`, not imported ad hoc.
6. **Tenant isolation is structural.** Every tenant-owned row carries `firm_id`; composite foreign keys keep
   parent/child firm IDs consistent; RLS denies by default. Legal reference data is globally readable but
   writable only by the service role.
7. **Privilege.** Document contents never enter logs, analytics or the AI audit table. The audit log stores
   only metadata (feature, model, tokens, latency, status, request hash). Storage is private and served via
   short-lived signed URLs.

---

## 2. Proposed folder structure

```text
juris/
├─ app/
│  ├─ layout.tsx
│  ├─ globals.css
│  ├─ (marketing)/
│  │  └─ page.tsx                     # minimal landing page; link to sign in
│  ├─ (auth)/
│  │  ├─ sign-in/page.tsx
│  │  ├─ sign-up/page.tsx
│  │  ├─ forgot-password/page.tsx
│  │  ├─ reset-password/page.tsx
│  │  ├─ auth/callback/route.ts       # Supabase code exchange (email + OAuth)
│  │  └─ layout.tsx
│  ├─ (onboarding)/
│  │  ├─ layout.tsx
│  │  └─ onboarding/page.tsx          # create firm / accept invite
│  ├─ (app)/
│  │  ├─ layout.tsx                   # authenticated shell
│  │  ├─ dashboard/page.tsx
│  │  ├─ matters/page.tsx             # Phase 1: empty state + list shell
│  │  ├─ research/page.tsx            # Phase 1: empty state
│  │  ├─ drafts/page.tsx              # Phase 1: empty state
│  │  └─ settings/
│  │     ├─ page.tsx                  # profile
│  │     ├─ firm/page.tsx             # firm details (Owner)
│  │     └─ members/page.tsx          # members + roles
│  ├─ api/
│  │  └─ health/route.ts
│  └─ not-found.tsx
├─ components/
│  ├─ ui/                             # shadcn primitives, customised
│  ├─ shell/
│  │  ├─ app-sidebar.tsx
│  │  ├─ mobile-nav.tsx
│  │  ├─ page-header.tsx
│  │  └─ theme-toggle.tsx
│  ├─ brand/
│  │  ├─ wordmark.tsx
│  │  └─ brand-mark.tsx
│  ├─ authorities/
│  │  ├─ verification-badge.tsx       # signature badge; reused from Phase 5
│  │  └─ court-level-label.tsx
│  ├─ matters/                        # shell components, expanded in Phase 2
│  ├─ common/
│  │  ├─ empty-state.tsx
│  │  ├─ loading-skeleton.tsx
│  │  ├─ error-state.tsx
│  │  └─ sample-data-badge.tsx
│  └─ forms/                          # shared form primitives
├─ lib/
│  ├─ env.ts                          # Zod-validated environment
│  ├─ ai/
│  │  ├─ types.ts                     # provider-agnostic request/result shapes
│  │  ├─ provider.ts                  # AiProvider interface + registry
│  │  ├─ anthropic.ts                 # default adapter (Phase 3 onward)
│  │  └─ schemas/                     # Zod schemas for structured outputs
│  ├─ auth/
│  │  ├─ client.ts
│  │  ├─ server.ts
│  │  ├─ middleware.ts
│  │  └─ guards.ts                    # requireUser / requireFirm / requireRole
│  ├─ db/
│  │  ├─ client.ts                    # browser client
│  │  ├─ server.ts                    # server + service-role clients
│  │  ├─ types.ts                     # generated Database types
│  │  └─ queries/                     # typed query modules per domain
│  ├─ legal-data/
│  │  ├─ provider.ts                  # LegalDataProvider contract
│  │  ├─ sample-provider.ts
│  │  ├─ registry.ts                  # provider selection by jurisdiction
│  │  ├─ verification.ts              # normalisation + status rules
│  │  └─ jurisdiction-filter.ts       # guard used by every retrieval path
│  ├─ packs/
│  │  ├─ types.ts                     # JurisdictionPack contract
│  │  ├─ registry.ts                  # lazy pack loading
│  │  └─ validate.ts                  # Zod validation at load time
│  ├─ citations/                      # Phase 5 parser; contract defined now
│  │  ├─ parser.ts
│  │  └─ formats.ts
│  ├─ validation/                     # shared Zod schemas (matter, firm, etc.)
│  └─ utils/
│     ├─ cn.ts
│     ├─ dates.ts
│     └─ text.ts
├─ db/
│  ├─ migrations/                     # numbered SQL migrations
│  ├─ tests/                          # RLS integration tests
│  └─ seed/                           # seed scripts (sample-marked)
├─ packs/
│  └─ ng/
│     ├─ index.ts                     # manifest + pack assembly
│     ├─ courts.ts
│     ├─ legislation.ts
│     ├─ citation-formats.ts
│     ├─ limitation-periods.ts        # empty / verify-marked until confirmed
│     ├─ templates/
│     └─ prompts/
├─ tests/
│  ├─ unit/
│  └─ integration/
├─ docs/
│  └─ phase-1-proposal.md
├─ middleware.ts
├─ .env.example
├─ README.md
├─ components.json                    # shadcn config
├─ eslint.config.mjs
├─ prettier.config.mjs
├─ vitest.config.ts
├─ tsconfig.json
└─ package.json
```

### Layering rules

- `app/` may import `components/` and `lib/` only.
- `lib/db/queries` may use Supabase; feature components may not.
- Only `lib/legal-data/*` may read legal-reference tables.
- Only `lib/packs/*` may read pack configuration.
- No file outside `/packs/ng` may contain Nigeria-specific legal facts, court names or citation formats.
- `service_role` key is imported only by server-only modules and never reaches a client bundle.

---

## 3. Database schema

### Enums

| Enum                  | Values                                                                                    |
| --------------------- | ----------------------------------------------------------------------------------------- |
| `user_role`           | `owner`, `lawyer`, `pupil`                                                                |
| `firm_plan`           | `trial`, `solo`, `firm`                                                                   |
| `matter_type`         | `criminal`, `civil`, `commercial`, `land`, `family`, `other`                              |
| `matter_side`         | `defend`, `prosecute`, `claimant`, `respondent`                                           |
| `matter_status`       | `draft`, `active`, `archived`                                                             |
| `criminal_law_regime` | `criminal_code`, `penal_code`, `other_state_code`, `not_applicable`                       |
| `document_status`     | `uploading`, `extracting`, `ready`, `failed`                                              |
| `authority_kind`      | `statute`, `case`, `rule`, `regulation`                                                   |
| `authority_scope`     | `domestic`, `foreign_persuasive`                                                          |
| `authority_source`    | `sample`, `licensed`, `scraped`                                                           |
| `verification_status` | `verified`, `unverified`, `not_found`                                                     |
| `draft_source`        | `ai`, `manual`                                                                            |
| `ai_feature`          | `snapshot`, `strategy`, `draft`, `citation_check`, `opposing_counsel`, `deadline_extract` |
| `generation_status`   | `queued`, `running`, `succeeded`, `failed`                                                |
| `deadline_status`     | `open`, `done`, `missed`                                                                  |

### Reference and tenancy tables

**`jurisdictions`**
`id uuid pk`, `code text unique not null` (`ng`), `name text`, `default_pack_version text`,
`is_active boolean`, timestamps.

**`jurisdiction_packs`**
`id uuid pk`, `jurisdiction_id fk`, `version text`, `status` (`draft|active|retired`),
`config jsonb`, `checksum text`, timestamps, `unique(jurisdiction_id, version)`.
Only one `active` pack per jurisdiction (partial unique index). The pack config in code is the source
of truth in Phase 1; the row records which version a matter was analysed under.

**`firms`**
`id uuid pk`, `name text`, `slug citext unique`, `plan firm_plan default 'trial'`,
`settings jsonb`, `created_by uuid`, timestamps.

**`users`** (profile mirror of `auth.users`)
`id uuid pk → auth.users`, `firm_id uuid fk null` (null during onboarding), `email citext`,
`full_name text`, `role user_role default 'pupil'`, `status` (`invited|active|deactivated`),
`last_seen_at`, timestamps.
`auth.users` is the identity source; `public.users` is the membership record. A trigger creates the
profile row on sign-up. Firm ownership is a single `owner` role row; transferring ownership is a
Phase 7 item.

**`firm_invites`** (schema now, email delivery deferred)
`id`, `firm_id`, `email citext`, `role user_role`, `token_hash text`, `invited_by`, `expires_at`,
`accepted_at`, `created_at`.

### Matter domain

**`matters`**
`id`, `firm_id`, `title`, `client_name`, `client_reference`, `matter_type`, `status`,
`jurisdiction_id`, `state_code text`, `side`, `criminal_law_regime criminal_law_regime`,
`court_id text`, `court_name text`, `suit_number text`, `brief_summary text`, `created_by`,
timestamps, `archived_at`.
Constraint: `matter_type = 'criminal'` requires `criminal_law_regime <> 'not_applicable'` before the
matter can leave `draft`; strategy generation will additionally refuse without it.
`(firm_id, id)` is a unique key used by child composite FKs.

**`documents`**
`id`, `firm_id`, `matter_id`, `uploaded_by`, `name`, `storage_path`, `mime_type`, `byte_size`,
`sha256`, `doc_type` (`brief|pleading|evidence|correspondence|other`), `status document_status`,
`extraction_error text`, `page_count int`, `extracted_at`, timestamps.
Composite FK `(firm_id, matter_id) → matters(firm_id, id)`.

**`document_chunks`**
`id`, `firm_id`, `matter_id`, `document_id`, `chunk_index`, `page_number`, `content text`,
`char_start`, `char_end`, `embedding vector(1536)`, `tsv tsvector`, `metadata jsonb`.
Used for fact-to-source links and later document Q&A. Embedding dimension is configured, not assumed
by the UI. No content is logged outside the database.

**`snapshots`**
`id`, `firm_id`, `matter_id`, `version int`, `data jsonb`, `edited_paths text[]`,
`generation_id`, `model text`, `created_by`, `created_at`, `unique(matter_id, version)`.
`edited_paths` records lawyer-edited field paths so regeneration can preserve them.

**`strategies`**
`id`, `firm_id`, `matter_id`, `snapshot_id`, `side matter_side`, `data jsonb`, `generation_id`,
`model`, `created_by`, `created_at`.

**`notes`**
`id`, `firm_id`, `matter_id`, `author_id`, `body text`, `created_at`, `updated_at`.

**`deadlines`**
`id`, `firm_id`, `matter_id`, `title`, `due_date date`, `basis text`,
`source_document_id`, `source_chunk_id`, `confidence` (`strong|moderate|weak`),
`status deadline_status`, `created_by`, timestamps.

### Authorities and readings

**`authorities`**
`id`, `jurisdiction_id`, `pack_version`, `scope authority_scope default 'domestic'`,
`source authority_source`, `kind authority_kind`, `title`, `citation`, `normalized_citation`,
`court_id`, `court_name`, `year int`, `is_sample boolean default true`, `metadata jsonb`,
timestamps.
Indexes: `(jurisdiction_id, kind)`, `normalized_citation`, full-text on `title`/`citation`.
`is_sample` must be true for every seeded row in Phase 1. The UI reads `source`/`is_sample` to show
the Sample data badge.

**`authority_sections`**
`id`, `authority_id`, `jurisdiction_id`, `section_number`, `heading`, `body text`,
`embedding vector(1536)`, `tsv`, timestamps.
Sections are separate so statute citations can resolve to a section rather than a whole Act.

**`matter_authorities`**
`id`, `firm_id`, `matter_id`, `authority_id`, `section_id`, `added_by`, `note text`,
`verification verification_status`, `created_at`, `unique(matter_id, authority_id, section_id)`.
Verification is copied from the server check at insertion time.

**`readings`**
`id`, `jurisdiction_id`, `title`, `author`, `kind` (`book|journal|commentary`), `year`,
`publisher`, `topics text[]`, `relevance_note text`, `source authority_source`, `is_sample`, timestamps.

### Drafting

**`drafts`**
`id`, `firm_id`, `matter_id`, `template_id text`, `title`, `doc_type text`,
`current_version int`, `created_by`, timestamps.

**`draft_versions`**
`id`, `firm_id`, `draft_id`, `version int`, `content jsonb`, `plain_text text`,
`source draft_source`, `generation_id`, `created_by`, `created_at`,
`unique(draft_id, version)`.
Unverified authorities are stored as explicit `authority_placeholder` nodes in the content JSON, with
`authorityId: null` and `citationText`, so they cannot be rendered as facts.

### Audit and usage

**`ai_generations`**
`id`, `firm_id`, `matter_id null`, `user_id`, `feature ai_feature`, `provider`, `model`,
`prompt_version`, `status generation_status`, `input_tokens int`, `output_tokens int`,
`latency_ms int`, `error_code text`, `request_hash text`, `created_at`.
**No prompt, completion, document text or excerpts.**

**`usage_counters`** (placeholder billing hooks)
`firm_id`, `period_start date`, `feature ai_feature`, `count int`, `limit_value int`,
`unique(firm_id, period_start, feature)`.

### Additions to the brief's core list, with reasons

| Additions            | Why                                                                          |
| -------------------- | ---------------------------------------------------------------------------- |
| `document_chunks`    | Required for fact-to-source links and semantic search over client documents. |
| `authority_sections` | Statute-level verification is too coarse; drafts cite sections.              |
| `firm_invites`       | Firm/workspace model needs a path to add members.                            |
| `usage_counters`     | Phase 7 usage limits; harmless placeholder now.                              |

### Row Level Security

Helpers (security definer, fixed `search_path`, `stable`):

- `public.current_firm_id()` → `users.firm_id` for `auth.uid()`
- `public.current_user_role()` → `users.role`
- `public.is_owner()`

Policy pattern:

- **Reference data** (`jurisdictions`, `jurisdiction_packs`, `authorities`, `authority_sections`,
  `readings`): readable by `authenticated`; no client insert/update/delete. Writes are service-role only.
- **Firm data** (`firms`, `users`, `firm_invites`, `matters`, `documents`, `document_chunks`,
  `snapshots`, `strategies`, `notes`, `deadlines`, `matter_authorities`, `drafts`, `draft_versions`,
  `ai_generations`): `firm_id = (select public.current_firm_id())`.
- **Owner-only**: update/delete on `firms`, member/role management in `users`, all `firm_invites`.
- **`ai_generations`**: no client inserts; users read their own rows, Owner reads all firm rows.
- **Storage bucket** `matter-documents`, private. Path: `{firm_id}/{matter_id}/{document_id}/{filename}`.
  Policy requires `storage.foldername(name)[1] = current_firm_id()::text`. No public URLs; 60-second
  signed URLs.
- **Pupil role default**: may read firm matters and add notes; may not create/archive matters, delete
  documents or manage members. This is a proposed policy and is easy to adjust; flag it in review.
- No per-matter ACL in the MVP: access is firm-wide.

RLS is tested with two real auth users in different firms against the hosted Supabase project
(see the blocking question below about credentials).

---

## 4. `LegalDataProvider` contract

```ts
// lib/legal-data/provider.ts
import type { JurisdictionCode } from "@/lib/packs/types";

export type AuthorityKind = "statute" | "case" | "rule" | "regulation";
export type AuthorityScope = "domestic" | "foreign_persuasive";
export type VerificationStatus = "verified" | "unverified" | "not_found";
export type ConfidenceLabel = "strong" | "moderate" | "weak";

export interface AuthorityRecord {
  id: string;
  jurisdictionCode: JurisdictionCode;
  packVersion: string;
  scope: AuthorityScope;
  kind: AuthorityKind;
  title: string;
  citation: string;
  normalizedCitation: string;
  courtId: string | null;
  courtName: string | null;
  courtRank: number | null;
  bindingLabel: string | null;
  year: number | null;
  isSample: boolean;
  source: "sample" | "licensed" | "scraped";
  metadata?: Record<string, unknown>;
}

export interface AuthoritySectionRecord {
  id: string;
  authorityId: string;
  sectionNumber: string;
  heading: string | null;
  body: string;
}

export interface AuthorityQuery {
  text: string;
  kinds?: AuthorityKind[];
  scope?: AuthorityScope; // defaults to 'domestic'
  courtIds?: string[];
  limit?: number; // clamped, default 20
  mode?: "hybrid" | "semantic" | "keyword";
}

export interface AuthorityHit {
  authority: AuthorityRecord;
  section?: AuthoritySectionRecord;
  score: number;
  snippet: string;
  whyRelevant: string;
  matchedVia: "semantic" | "keyword" | "citation";
}

export interface CitationContext {
  matterId?: string;
  courtId?: string | null;
  asAt?: string; // date for historical matching
}

export interface CitationVerification {
  input: string;
  parsed: {
    format: string;
    volume?: string;
    year?: number;
    page?: string;
    reportSeries?: string;
    courtCode?: string;
    parties?: string;
  } | null;
  status: VerificationStatus;
  matchedAuthorityId: string | null;
  matchedSectionId: string | null;
  matchConfidence: number; // 0–1, independent of the status
  reason: string;
  candidates: Array<{
    authorityId: string;
    citation: string;
    title: string;
    status: VerificationStatus;
  }>;
}

export interface ReadingQuery {
  text: string;
  topics?: string[];
  kinds?: Array<"book" | "journal" | "commentary">;
  limit?: number;
}

export interface ReadingHit {
  id: string;
  title: string;
  author: string;
  kind: "book" | "journal" | "commentary";
  year: number | null;
  publisher: string | null;
  relevanceNote: string;
  isSample: boolean;
  score: number;
}

export interface LegalDataProvider {
  readonly jurisdictionCode: JurisdictionCode;
  readonly packVersion: string;

  searchAuthorities(query: AuthorityQuery): Promise<AuthorityHit[]>;
  getAuthority(authorityId: string): Promise<AuthorityRecord | null>;
  getAuthoritySection(sectionId: string): Promise<AuthoritySectionRecord | null>;
  verifyCitation(citation: string, context?: CitationContext): Promise<CitationVerification>;
  searchReadings(query: ReadingQuery): Promise<ReadingHit[]>;
}
```

Implementation notes:

- The provider is constructed with a jurisdiction and pack version. Every query is scoped in SQL
  **and** re-checked in `jurisdiction-filter.ts`; a record from another jurisdiction throws rather than
  being returned.
- `getAuthority` and `getAuthoritySection` return `null` unless the record belongs to the provider's
  jurisdiction.
- `verifyCitation` is the only function permitted to produce `verified`. Normalisation is deterministic
  (case folding, punctuation, reporter abbreviations from pack config), never model-based.
- `scan`/`search` results carry `whyRelevant` generated later by the AI service, but the authority record
  itself is always database-sourced.
- A future `HybridProvider` composes `SampleProvider`, licensed data and an optional foreign-persuasive
  layer. The interface deliberately has no "all jurisdictions" mode.
- `LegalDataProvider` is read-only. Adding an authority to a matter writes through the normal data layer,
  not through the provider.

Phase 1 ships `SampleProvider` with the interface and jurisdiction guard implemented. It returns no
authorities until legitimate records exist; there will be no fake statutes or sections. Dev-only
placeholder case records are deliberately deferred to Phase 5, where the citation checker can demonstrate
the three verification states with `SAMPLE: NOT REAL` records.

---

## 5. Jurisdiction-pack contract

```ts
// lib/packs/types.ts
export type JurisdictionCode = string; // 'ng'

export interface CourtDefinition {
  id: string;
  name: string;
  rank: number; // 100 Supreme Court → 30 Magistrate
  bindingLabel: string; // "Binding on all lower courts"
  level: "apex" | "appellate" | "superior" | "lower";
  states?: string[] | "all";
}

export interface CitationFormatDefinition {
  id: string; // 'nwlr'
  label: string;
  pattern: string; // regex source; compiled by the parser
  fields: Record<string, string>;
  verification: "sample_verify" | "confirm_required";
  example: string;
}

export interface LegislationDefinition {
  id: string;
  title: string;
  year: number;
  scope: "federal" | "state";
  status: "in_force" | "amended" | "repealed";
  citationAlias?: string;
}

export interface JurisdictionPack {
  manifest: {
    code: JurisdictionCode;
    name: string;
    version: string;
    status: "draft" | "active";
    supportedStates: string[];
    createdAt: string;
    notes?: string;
  };
  courts: CourtDefinition[];
  citationFormats: CitationFormatDefinition[];
  legislation: LegislationDefinition[];
  limitationPeriods: Array<{
    id: string;
    causeOfAction: string;
    periodLabel: string;
    source: string;
    verification: "sample_verify" | "confirm_required";
  }>;
  templates: Array<{ id: string; label: string; fileName: string }>;
  promptRules: string[]; // jurisdiction-specific guardrails
}
```

The pack is validated with Zod at load time. Tests assert every pack has a unique apex court, monotonic
court ranks, unique court/citation/legislation IDs, and at least one citation format. Phase 1 Nigeria pack
contains court hierarchy and statute titles only. Citation regexes will be tagged `confirm_required` until
tested against real citations, because I am not going to guess at exact reporter punctuation.

---

## 6. Design foundation

- **Palette** (CSS variables, OKLCH or HSL, full light/dark):
  - Ink/navy base, warm paper surface, one muted brass accent.
  - Semantic only: Verified = deep green; Unverified = amber; Not found/conflict = red.
  - Verified/unverified/not-found always paired with an icon and text label — never colour alone.
- **Typography**:
  - Headings, wordmark and all long-form/draft text: **Source Serif 4**.
  - UI: **Inter**.
  - Citations and numeric references: UI sans with tabular numerals (no third family).
  - Reading measure capped at ~68ch; 1.7 line height for documents.
- **Components**: shadcn/ui primitives restyled via tokens; no stock look. Thin 1px dividers, minimal
  shadows, no gradients, no chat UI, no robot imagery.
- **Signature**: `VerificationBadge` with three unmistakable states, plus `CourtLevelLabel`; both are
  built in Phase 1 and used consistently later.
- **Motion**: 160–220ms ease-out, opacity/position only; `prefers-reduced-motion` disables transforms.
- **Accessibility**: AA contrast, visible 2px focus ring, skip link, labelled landmarks, keyboard-navigable
  sidebar, responsive down to 360px.
- **Wordmark**: "Juris" in Source Serif 4 with restrained tracking; no icon required.

I will present a single visual direction for approval rather than multiple themes.

---

## 7. Phase 1 build plan

1. **Scaffold** — Next.js App Router + strict TypeScript, Tailwind, ESLint/Prettier, Vitest, shadcn/ui;
   initialise git; `.env.example`; Zod-validated `lib/env.ts`.
2. **Design foundation** — tokens, fonts, dark mode, base primitives, wordmark, verification badge,
   shell navigation, responsive mobile drawer, empty/error/loading primitives.
3. **Database** — migrations for all tables/enums/indexes/composite FKs; RLS helper functions and
   policies; storage bucket policy; profile-on-signup trigger; seed Nigeria jurisdiction + pack row.
   No fake legal content.
4. **Auth and onboarding** — Supabase email/password and Google callback; middleware session refresh;
   guarded route groups; create-firm onboarding assigning Owner; member list and role management for
   Owner; `requireUser`/`requireFirm`/`requireRole` guards.
5. **Packs** — pack contract, validation, registry, Nigeria manifest with court hierarchy and statute
   titles; no hardcoded Nigeria in core.
6. **Legal-data skeleton** — provider interface, jurisdiction guard, `SampleProvider`, unit tests.
7. **Settings and shell pages** — profile, firm, members, placeholder Dashboard/Matters/Research/Drafts
   with honest empty states.
8. **Tests and documentation** — Vitest unit tests for env/pack/jurisdiction guard; integration tests for
   cross-firm isolation and role limits; README with setup, architecture and "how to add a jurisdiction
   pack".

### Phase 1 acceptance criteria

- A new user can sign up, create a firm, become Owner and reach the dashboard.
- A second user can be attached to the firm (manual seed if email invitations are deferred) and sees only
  that firm's data.
- RLS tests prove Firm A cannot read Firm B's matters, documents, notes or drafts.
- Dark mode, keyboard navigation and mobile layout work across the shell.
- `npm run lint`, `npm run test`, `npm run build` pass.
- No legal authority record exists in seed data unless it is a real statute title; no section text,
  no case law.

### Explicitly out of scope for Phase 1

- Matter creation flow and document upload (Phase 2).
- AI calls and prompt implementation (Phase 3 onward; only the interface exists).
- Authority panel, citation checker, reading list (Phase 5).
- Email delivery for invites (schema only).
- Real legal data ingestion.

---

## 8. Uncertainties I will not guess at

- Exact NWLR/SCNJ/LPELR/FWLR citation punctuation and field ordering. Config is structured, but each
  regex is marked `confirm_required` until tested with real examples.
- Limitation periods. The table ships empty; no period is asserted until verified.
- Court hierarchy nuances (e.g. Sharia/Customary Courts of Appeal coverage by state). The Phase 1 pack
  will model them generically and mark state coverage as needing confirmation.
- Whether pupils may create drafts. Proposed default: yes, notes/drafts; no matter lifecycle/admin.
- Whether the firm needs per-matter access control in the MVP. Proposed: firm-wide for now.

---

## 9. Blocking questions

1. **Supabase environment.** This machine has no Docker and no Supabase CLI. Can you create a hosted
   Supabase project and place its URL, anon key and service-role key in `.env.local`? (Do not paste the
   service-role key into chat.) Without that I can build the schema and UI, but I cannot verify auth,
   storage or RLS.
2. **Google sign-in.** Do you have Google OAuth credentials ready? If not, I will ship email/password
   first and wire Google as soon as credentials exist.
3. **Firm membership in Phase 1.** Is a manual/seed member sufficient, or do you want working emailed
   invitations in Phase 1? (Email requires SMTP configuration in Supabase.)
