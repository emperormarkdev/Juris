# Juris

A private research and drafting workspace for legal teams. Phase 1 is the foundation: authentication,
firm tenancy, Row Level Security, a jurisdiction-pack architecture and the legal-data contract.

Launch jurisdiction: **Nigeria**. The brand and architecture are jurisdiction-neutral; Nigeria exists only
as a pack (`/packs/ng`) and reference seed data.

> Juris is an assistant, not a lawyer. It never gives final legal advice.

---

## Phase 1 status

### Built

- Next.js 16 App Router, strict TypeScript, Tailwind CSS v4 and a customised shadcn/ui base.
- Editorial design system: warm paper, ink, muted brass accent, full dark mode, Source Serif 4 + Inter,
  accessible focus states, reduced-motion support.
- Supabase email/password authentication, email confirmation callback, password reset, sign-out.
- Firm onboarding: first user creates a firm and becomes Owner.
- Firm roles: Owner, Lawyer, Pupil / Assistant. Owner-only role management.
- Complete Phase 1 database schema and RLS policies for all core entities, including storage policies.
- App shell with Dashboard, Matters, Research, Drafts and Settings.
- Nigeria jurisdiction pack: court hierarchy, core legislation _titles_, citation-format configuration
  without patterns, jurisdiction-specific prompt rules.
- `LegalDataProvider` contract, jurisdiction enforcement guard and `SampleProvider` with no legal records.
- Settings: profile, firm and member roles.
- Unit tests for packs, jurisdiction isolation, verification logic and redirect safety.
- Integration test proving one firm cannot read another firm's rows or storage objects.
- Honest empty and phase-gated states everywhere.

### Not built in Phase 1

- Matter creation and document upload/extraction (Phase 2).
- Case snapshot, strategy engine, authority panel, reading list, citation checker (Phases 3–5).
- Drafting and export (Phase 6).
- Deadline extraction, opposing-counsel simulation, usage limits UI (Phase 7).
- Emailed invitations. The schema exists; the UI and email delivery do not.
- Google sign-in. Auth is structured so the provider can be added without refactoring.
- Real legal data. There is **no case law, statutory section text, limitation period or reading-list
  entry** in this build.

---

## Stack

| Layer         | Choice                                                       |
| ------------- | ------------------------------------------------------------ |
| App           | Next.js 16.4 (App Router), React 19, strict TypeScript       |
| Styling       | Tailwind CSS v4, custom shadcn/ui primitives, Lucide icons   |
| Data/auth     | Supabase Postgres, Auth, Storage, RLS                        |
| Vector search | pgvector, prepared in schema (`vector(1536)`)                |
| Validation    | Zod 4                                                        |
| AI            | Provider-agnostic contract in `/lib/ai`; no calls in Phase 1 |
| Tests         | Vitest + Supabase integration harness                        |

---

## Quick start

### 1. Install

```powershell
npm install
```

### 2. Create the Supabase project

Create a hosted Supabase project. From **Project Settings → API**, copy:

- Project URL
- `anon` public key
- `service_role` key

Create `.env.local` from `.env.example` and fill it in:

```powershell
Copy-Item .env.example .env.local
```

```dotenv
NEXT_PUBLIC_SUPABASE_URL=https://your-project-ref.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=...
SUPABASE_SERVICE_ROLE_KEY=...
NEXT_PUBLIC_SITE_URL=http://localhost:3000
AI_PROVIDER=anthropic
ANTHROPIC_API_KEY=
```

`SUPABASE_SERVICE_ROLE_KEY` is server-only. It is used for seeding and the RLS test harness. Never prefix
it with `NEXT_PUBLIC_` and never commit `.env.local`.

### 3. Apply the database migrations

Run the files in **numeric order**. The migrations are written for the Supabase SQL editor and are safe to
apply to a fresh project.

1. Open **SQL Editor → New query**.
2. Paste and run `db/migrations/0001_extensions_and_enums.sql`.
3. Repeat in order through `0009_seed_reference.sql`.

| File                            | Purpose                                                       |
| ------------------------------- | ------------------------------------------------------------- |
| `0001_extensions_and_enums.sql` | `pgvector`, enum types                                        |
| `0002_core_tenancy.sql`         | firms, users, invites                                         |
| `0003_matters_documents.sql`    | matters, documents, chunks                                    |
| `0004_authorities_readings.sql` | jurisdictions, packs, authorities, sections, readings         |
| `0005_drafting_audit.sql`       | snapshots, strategies, notes, drafts, deadlines, audit, usage |
| `0006_functions_triggers.sql`   | updated-at triggers, profile creation, firm/role RPCs         |
| `0007_rls_policies.sql`         | RLS enablement, policies and grants                           |
| `0008_storage.sql`              | private `matter-documents` bucket and storage policies        |
| `0009_seed_reference.sql`       | Nigeria jurisdiction, active pack row, matter jurisdiction FK |

Do not run `0009` before `0004`; the seed needs the jurisdiction tables. Do not skip `0009`; the matter
jurisdiction foreign key is added there.

**Alternative:** if you have the Supabase CLI and a linked project, you can run the same files with
`psql "$env:DATABASE_URL" -v ON_ERROR_STOP=1 -f <file>` in numeric order. The SQL editor path is the
canonical one for this build.

### 4. Configure Auth URLs

In Supabase **Authentication → URL Configuration**:

- **Site URL:** `http://localhost:3000`
- **Redirect URLs:** add
  - `http://localhost:3000/auth/callback`
  - your deployed equivalent, e.g. `https://app.example.com/auth/callback`

In **Authentication → Providers → Email**, enable email/password. You can keep confirmation enabled
(the app handles the callback) or disable it for local development. For production, configure custom SMTP.

### 5. Run the app

```powershell
npm run dev
```

Open <http://localhost:3000>. Create an account, confirm your email if required, then create your firm
workspace. The first user becomes Owner.

Health check: <http://localhost:3000/api/health> returns `{ "status": "ok", "phase": 1, ... }`.

---

## Post-connection verification checklist

Work through this once, in a development project.

### Database and auth

- [ ] All nine migrations ran without errors.
- [ ] `select count(*) from public.jurisdictions where code = 'ng';` returns `1`.
- [ ] `select count(*) from public.jurisdiction_packs where status = 'active';` returns `1`.
- [ ] `select count(*) from public.authorities;` returns `0` (no fake law).
- [ ] `select count(*) from public.readings;` returns `0`.
- [ ] `select count(*) from public.limitation_periods;` is not applicable in Phase 1; the table lives in the
      pack config, not the database. Verify `/packs/ng/limitation-periods.ts` is empty.
- [ ] RLS is enabled. Run:

```sql
select c.relname, c.relrowsecurity
from pg_class c
join pg_namespace n on n.oid = c.relnamespace
where n.nspname = 'public' and c.relkind = 'r'
order by c.relname;
```

Every tenant table must show `true`.

- [ ] Sign up in the app. A row appears in `public.users` after the `on_auth_user_created` trigger runs.
- [ ] Create a firm. Your `users.firm_id` is populated and `role = 'owner'`.
- [ ] Refresh the dashboard; the session persists.
- [ ] Sign out; protected URLs redirect to `/sign-in`.

### Storage

- [ ] Supabase **Storage** shows a private bucket named `matter-documents`.
- [ ] The bucket is not public.
- [ ] Uploading a file through the app later uses path prefix `{firm_id}/...`. The storage policies only
      allow the caller's firm prefix.

### Cross-firm isolation (required)

The integration test creates two temporary firms and users, writes one matter and one private storage
object per firm, and proves:

- Firm A cannot select Firm B's matter, document, firm or member rows.
- Firm A cannot download Firm B's stored file.
- Firm A cannot upload into Firm B's storage prefix.
- Firm A can read and upload within its own prefix.

Run it against a **development** project only:

```powershell
npm run test:rls
```

The test is skipped unless all three Supabase variables are present. It cleans up its own users, firms,
matters and storage objects. If an email rate limit interrupts setup, wait a few minutes and run it again.

### Role checks

- [ ] Owner sees member role controls in **Settings → Members**.
- [ ] Owner cannot change their own role.
- [ ] A Lawyer or Pupil sees no role controls.
- [ ] A Pupil cannot create a matter or delete a document even by calling the API directly (RLS enforces
      this; the Phase 1 UI has no matter creation yet).

### Manual second member (for Phase 1 testing)

1. In **Authentication → Users**, add a user with auto-confirm, or sign up normally in a private window.
2. Attach the profile to the firm:

```sql
update public.users
set firm_id = (select id from public.firms where slug like 'your-firm-prefix%'),
    role = 'lawyer'
where email = 'second.member@example.com';
```

3. Sign in as that user. They should see the same firm, but no Owner-only controls.

To test isolation by hand, create a **separate firm** with a second account instead. The two firms must
never see each other's data.

### Auth hardening

- [ ] Email confirmation is enabled for production.
- [ ] Custom SMTP is configured before inviting real users.
- [ ] Redirect URL allow-list contains only your own origins.
- [ ] The service-role key exists only in server environment variables.

---

## Architecture

```text
app/                    routes, server actions, route handlers
components/             shell, auth, settings, design-system primitives
lib/ai/                 one provider contract for all future AI calls
lib/auth/               session context, guards, redirect safety
lib/db/                 Supabase clients, typed query modules
lib/legal-data/         LegalDataProvider, jurisdiction guard, SampleProvider
lib/packs/              pack schema, validation, registry
db/migrations/          schema, functions, RLS, storage, seed
db/tests/               reserved for SQL-level tests
packs/ng/               Nigeria courts, legislation titles, citation config, prompts
tests/unit/             fast, deterministic tests
tests/integration/      live Supabase RLS and storage proof
```

### Core engine, jurisdiction packs

Legal facts do not live in core code. A pack owns:

- court hierarchy and binding weight;
- citation formats;
- legislation index;
- limitation periods;
- document templates;
- prompt rules;
- supported states.

`getPack(code)` validates a pack at load time. Court IDs, ranks, citation IDs and legislation IDs must be
unique; the pack must define an apex court; an unconfirmed citation format may not carry a regex.

**Current Nigeria pack honesty:** court binding descriptions, court existence by state, some legislation
years and all citation formats need Nigerian legal review. Citation patterns are deliberately `null` and
marked `confirm_required`. Do not fill them until practising lawyers confirm the formats.

### Legal data

Nothing in the app reads legal-reference tables except `/lib/legal-data`. Features call:

```ts
const provider = createLegalDataProvider(jurisdictionCode);
await provider.searchAuthorities({ text });
await provider.getAuthority(id);
await provider.verifyCitation(citation);
```

`SampleProvider` currently has no records. It returns empty results and computes citation verification
deterministically. The jurisdiction guard rejects any record from another jurisdiction with an error rather
than silently dropping it.

The AI boundary will pass **internal authority IDs**, never free-form citations. The server re-resolves
each ID and re-checks supporting text. A model cannot set `verified`.

### Verification states

| State        | Meaning                                       | UI treatment    |
| ------------ | --------------------------------------------- | --------------- |
| `verified`   | Matched to a record in this jurisdiction pack | Green + tick    |
| `unverified` | Suggested, no match                           | Amber + warning |
| `not_found`  | Cited text absent from the pack               | Red + cross     |

Every state is paired with an icon and text label; colour is never the only signal. `VerificationBadge` is
the single component used everywhere.

### Tenancy and privilege

- Every tenant-owned row has `firm_id`.
- Composite foreign keys prevent a child row from pointing at another firm's parent.
- RLS is deny-by-default. Firm membership and roles are read from `public.users` through
  `security definer` helpers to avoid recursive policies.
- Firm metadata and member roles are written through narrow RPCs, not client `UPDATE` policies.
- Storage is private. Paths begin with `{firm_id}/`; policy uses `storage.foldername(name)[1]`.
- `ai_generations` has no prompt, completion or excerpt columns. Do not add them.
- Do not log document contents or AI prompts. The global error boundary logs only the error digest.

### Firm-wide access and the planned per-matter ACL

Phase 1 uses **firm-wide matter access**. This is intentional for the MVP and does not yet protect against
internal confidentiality walls or conflicts of interest inside a large firm.

Per-matter access control is planned for a later phase. The schema is compatible with adding it without
rewriting existing data:

- `matters` already has a stable `firm_id`/`id` key;
- every matter-scoped table carries both IDs;
- RLS is centralised in SQL, so a matter-membership policy can be layered on without changing feature code;
- the UI already resolves access through server guards and query helpers rather than direct table access.

Do not add feature-level permission logic that bypasses RLS. Any per-matter ACL should be implemented in
the policy layer and a single access helper.

---

## Adding a jurisdiction pack

1. Create `packs/<code>/` with:
   - `courts.ts`
   - `legislation.ts`
   - `citation-formats.ts`
   - `limitation-periods.ts`
   - `index.ts` (manifest + assembly)
2. Use the types in `lib/packs/types.ts`. Do not add country conditionals to core code.
3. Keep uncertain legal content out. Mark entries `sample_verify` or `confirm_required`.
4. Add the pack to `rawPacks` in `lib/packs/registry.ts`.
5. Add jurisdiction and active pack rows in a new migration. Never use a made-up authority record to make
   a screen look populated.
6. Add tests that validate pack structure and that retrieval is scoped to the new code.
7. Review court rank and binding labels with a lawyer qualified in that jurisdiction.

If the country needs a new citation parser, implement it behind pack configuration. Do not branch on
`jurisdictionCode === "ng"` in feature code.

---

## Commands

```powershell
npm run dev          # development server
npm run build        # production build + type check
npm run start        # serve a production build
npm run lint         # ESLint
npm run typecheck    # tsc --noEmit
npm test             # unit tests (no network)
npm run test:rls     # live RLS + storage test (requires Supabase env)
npm run format       # Prettier
```

---

## Configuration notes

### Google sign-in (later)

No Google button is rendered and no provider is configured. To add it:

1. Configure the Google provider in Supabase.
2. Add a button that calls `supabase.auth.signInWithOAuth({ provider: "google", options: { redirectTo } })`.
3. The existing `/auth/callback` route already exchanges the code. No refactor is required.

### AI provider

No AI call is made in Phase 1. `/lib/ai/provider.ts` is the only resolution point. When Phase 3 starts,
implement an adapter and keep structured outputs validated with Zod. Never send more of the matter than a
feature needs.

### Supabase vs equivalent

The repository targets Supabase. Switching providers would require replacing `lib/db`, auth middleware,
storage policies and the SQL migrations. The legal-data, pack and AI contracts are independent.

---

## Known limitations and open verification items

- No real legal data. Authority search will return nothing until a licensed or verified source is connected.
- Citation regexes for NWLR, SCNJ, LPELR and FWLR are intentionally empty.
- Limitation periods are intentionally empty.
- Court hierarchy nuances (especially Sharia and Customary Courts of Appeal coverage, and lower-court
  nomenclature by state) require confirmation.
- Some legislation years or formal titles are marked `confirm_required` in the Nigeria pack.
- Emailed invitations, ownership transfer and per-matter access control are deferred.
- Billing is placeholder only; no payment integration.
- The AI audit view and usage limits arrive in Phase 7; the tables exist now.

---

## Tests

`npm test` runs without Supabase and covers:

- pack validation, uniqueness and the no-pattern citation rule;
- jurisdiction mismatch rejection;
- sample provider verification behavior and provenance flags;
- safe auth redirect handling.

`npm run test:rls` requires a development Supabase project and proves cross-firm row and storage isolation.
It is intentionally excluded from the default test command because it writes to a live database.
