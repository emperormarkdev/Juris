# Juris

A private research and drafting workspace for legal teams. The vertical slice through all seven phases is
implemented: authentication and firm tenancy, matter intake, document extraction, evidence-grounded
analysis, research and citation checks, versioned drafting and export, deadlines, opposing-counsel
simulation and usage controls.

Launch jurisdiction: **Nigeria**. The brand and architecture are jurisdiction-neutral; Nigeria exists only
as a pack (`/packs/ng`) and reference seed data.

> Juris is an assistant, not a lawyer. It never gives final legal advice.

---

## Status

### Built

- Next.js 16 App Router, strict TypeScript, Tailwind CSS v4 and a customised shadcn/ui base.
- Supabase email/password authentication, email confirmation callback, password reset, sign-out.
- Firm onboarding and Owner / Lawyer / Pupil roles.
- Complete database schema, RLS and private storage policies. Migration `0010` adds AI quota and
  document-chunk RPCs.
- Matter intake with jurisdiction, court, side and criminal-law-regime separation.
- Private document upload (PDF, DOCX, TXT, Markdown) with text extraction and chunking.
- Case snapshot, litigation strategy and opposing-counsel analysis, generated from matter documents by
  Claude and stored as versioned records.
- Authority search, reading list and server-side citation verification against the active pack.
- Versioned drafts, DOCX export and a print-to-PDF view.
- Deadline diary with manual dates and explicit-date extraction. Juris never calculates a limitation
  period from memory.
- AI usage counters, role-gated generation and metadata-only audit history.
- Unit tests, a live cross-firm RLS/storage test, lint, typecheck and production build.

### Deliberately not built

- Real legal data. There is **no case law, statutory section text, limitation period or reading-list
  entry** in this build. Authority search stays empty until a licensed or verified source is connected.
- Emailed invitations. The schema exists; no SMTP or invitation flow is wired.
- Google sign-in. Auth is structured so the provider can be added without refactoring.
- Billing. The plan is a placeholder and usage limits come from the firm record.

---

## Stack

| Layer         | Choice                                                                      |
| ------------- | --------------------------------------------------------------------------- |
| App           | Next.js 16.4 (App Router), React 19, strict TypeScript                      |
| Styling       | Tailwind CSS v4, custom shadcn/ui primitives, Lucide icons                  |
| Data/auth     | Supabase Postgres, Auth, Storage, RLS                                       |
| Vector search | pgvector, prepared in schema (`vector(1536)`)                               |
| Validation    | Zod 4                                                                       |
| AI            | Anthropic adapter, Zod-validated structured output, no direct browser calls |
| Tests         | Vitest + Supabase integration harness                                       |

---

## Quick start

### 1. Install

```powershell
npm install
```

### 2. Create the Supabase project

Create a hosted Supabase project. From **Project Settings → API Keys**, copy:

- Project URL
- publishable key (`sb_publishable_...`)
- secret key (`sb_secret_...`)

The publishable/secret pair is the current Supabase key model. The legacy `anon` and `service_role`
names are still accepted as a fallback while existing projects migrate, but new projects should use the
new keys.

Create `.env.local` from `.env.example` and fill it in:

```powershell
Copy-Item .env.example .env.local
```

```dotenv
NEXT_PUBLIC_SUPABASE_URL=https://your-project-ref.supabase.co
NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=sb_publishable_...
SUPABASE_SECRET_KEY=sb_secret_...
NEXT_PUBLIC_SITE_URL=http://localhost:3000
AI_PROVIDER=anthropic
AI_MODEL=claude-sonnet-5-5
ANTHROPIC_API_KEY=
```

`SUPABASE_SECRET_KEY` is server-only. It is used by the RLS test harness and trusted server tooling.
Never prefix it with `NEXT_PUBLIC_`, use it in a browser, or commit `.env.local`. Secret keys return 401
when used from a browser.

`ANTHROPIC_API_KEY` is optional. Without it, matters, uploads, research and manual drafting still work;
AI actions stay disabled and explain what to configure.

### 3. Apply the database migrations

Run the files in **numeric order**. The migrations are written for the Supabase SQL editor and are safe to
apply to a fresh project.

1. Open **SQL Editor → New query**.
2. Paste and run `db/migrations/0001_extensions_and_enums.sql`.
3. Repeat in order through `0010_ai_usage.sql`.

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
| `0010_ai_usage.sql`             | AI quota/audit RPCs, document-chunk writes, strategy kind     |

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

- [ ] All ten migrations ran without errors.
- [ ] `select count(*) from public.jurisdictions where code = 'ng';` returns `1`.
- [ ] `select count(*) from public.jurisdiction_packs where status = 'active';` returns `1`.
- [ ] `select count(*) from public.authorities;` returns `0` (no fake law).
- [ ] `select count(*) from public.readings;` returns `0`.
- [ ] `/packs/ng/limitation-periods.ts` is empty. Limitation periods are pack configuration,
      not a database table.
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
- [ ] A Pupil sees no matter-create or document-upload controls, and RLS rejects those writes if the API
      is called directly.

### Manual second member (until invitations ship)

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
db/migrations/          schema, functions, RLS, storage, seed, AI quota RPCs
db/tests/               notes on the database-level test strategy
lib/documents/          PDF/DOCX extraction and chunking
lib/matters/            matter context assembly for analysis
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

The MVP uses **firm-wide matter access**. This is intentional and does not yet protect against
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

`/lib/ai/provider.ts` is the only resolution point. The Anthropic adapter requests a single structured
tool result and validates it with Zod before storage. Model calls never happen in the browser, and the
audit table stores metadata only — never prompts, excerpts or output. Quotas are reserved by the
`reserve_ai_generation` RPC in migration `0010`; failures are recorded with the `failed` status.

The prompts instruct the model to work only from uploaded matter materials, never to assert law from
memory, and to use `[AUTHORITY REQUIRED — VERIFY]` placeholders in drafts. Those are guardrails, not a
substitute for counsel review.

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
