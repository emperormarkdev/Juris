# Database tests

The cross-firm RLS and storage proof lives at `tests/integration/rls.test.ts` and runs through the Supabase
JS clients, not pgTAP. This keeps the test close to the policies the application actually exercises.

Run it against a development project only:

```powershell
npm run test:rls
```

It requires `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY` and `SUPABASE_SERVICE_ROLE_KEY`.
It creates two temporary firms and users, then removes them and their storage objects in `afterAll`.

Do not add a test that writes fabricated legal authorities into a real project.
