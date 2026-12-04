# Testing & Security Standards

## 1. Test pyramid

| Layer | Tool | Location | Command | Runs |
| --- | --- | --- | --- | --- |
| Unit (pure logic: access rules, validation, redirects, navigation, checklists) | Vitest | `src/**/*.test.ts` | `npm test` | Every change, CI |
| Component (rendering, a11y semantics, demo labelling) | Vitest + Testing Library | `src/components/__tests__` | `npm test` | Every change, CI |
| Server actions (mocked Supabase: validation, error mapping, redirects, authz before writes) | Vitest | `src/app/__tests__` | `npm test` | Every change, CI |
| Guard rails (repo-wide rules from CLAUDE.md) | Vitest | `test/guards.test.ts` | `npm test` | Every change, CI |
| Database / RLS (real Postgres, Supabase auth shim, every migration) | psql scripts | `supabase/tests/` | `npm run test:db` | Any SQL change, CI |
| End-to-end + accessibility (axe, WCAG 2 A/AA) on desktop and mobile | Playwright | `e2e/` | `npm run test:e2e` | UI/route changes, CI |
| Staging smoke (real Supabase) | Manual checklist → automated in Phase 2 | §5 below | — | Before each phase gate |

**Definition of done for any feature:** typecheck, lint, unit and relevant suites green; new tables have RLS tests covering
own-tenant allow, cross-tenant deny, anonymous deny and privilege-escalation deny; new screens pass axe and work at 360px.

## 2. Phase 1 results (2026-12-04)
- `npm run typecheck` ✅ · `npm run lint` ✅ · `npm run build` ✅
- `npm test` ✅ 79 tests (8 files)
- `npm run test:db` ✅ RLS tests T1–T14 (verified to fail when a policy is loosened)
- `npm run test:e2e` ✅ 38 tests (19 × desktop + mobile), including axe scans of landing and auth pages
- Not yet run: live sign-up/confirm/onboarding round-trip against a real Supabase project (no project keys in this environment).

## 3. Security standards

**Authentication**
- Supabase Auth with PKCE; sessions in HTTP-only cookies via `@supabase/ssr`; server code validates with `auth.getUser()`, never trusts `getSession()`.
- Password policy: ≥10 chars with a letter and number (client + server); also set Supabase's minimum length and enable leaked-password protection.
- Generic credential errors; password reset always returns the same message (no account enumeration).
- Sign-out is POST-only with an Origin check. `?next=` redirects pass through `safeRedirectPath` (open-redirect safe).
- Phase 2: MFA required for platform admins; session revocation on password change.

**Authorization & tenancy**
- Postgres RLS on every table (test T14 asserts it), policies via `SECURITY DEFINER` helpers with `search_path=''`.
- Column-level grants; no direct inserts — multi-table writes through validated RPCs; default privileges revoked for future tables.
- Server-side guards (`requireRole`) on every protected layout **and** page; server actions re-check identity and re-validate input.
- Admin is a separate grant (`platform_admins`) writable only by the service role; never derived from user-editable data.
- The proxy is not a security boundary.

**Secrets & data**
- Only `NEXT_PUBLIC_SUPABASE_URL` / `NEXT_PUBLIC_SUPABASE_ANON_KEY` reach the browser. Server secrets only in `server-only` modules (guard-tested).
- `.env*` git-ignored except `.env.example`. Rotate any secret that is ever committed.
- No social passwords, ever (guard-tested). OAuth tokens encrypted, never selectable by `authenticated`.
- PII minimisation; audit log for security-relevant actions; GDPR/CCPA export & deletion (Phase 6 self-serve, manual before).

**Web hardening**
- Headers: HSTS, `X-Frame-Options: DENY`, `nosniff`, Referrer-Policy, Permissions-Policy; `X-Powered-By` removed.
- Planned: nonce-based Content-Security-Policy (Phase 2, once third-party scripts are known); rate limiting on custom endpoints (Upstash/Vercel); dependency scanning (Dependabot / `npm audit` in CI).
- React escaping by default; no `dangerouslySetInnerHTML` without sanitisation.
- Webhooks (Phase 5): signature verification, replay protection, idempotency keys.

**Process**
- Run the `/security-review` skill on every PR touching auth, SQL or integrations.
- Threat-model each new module (STRIDE notes in the PR description).
- Incident response: revoke keys, rotate secrets, review `audit_log`, notify affected users per law.

## 4. Running the suites locally
```bash
npm install
npm run typecheck && npm run lint && npm test
npm run test:db      # needs Postgres binaries (or TEST_DATABASE_URL pointing at an empty database)
npm run test:e2e     # builds the app and runs Playwright (Chromium)
```

## 5. Staging verification checklist (Phase 1 gate)
With a real Supabase project (migration applied, Site URL + `/auth/callback` in the redirect allow-list):
1. Sign up as creator from `/signup?role=creator` → confirmation email arrives → link lands on `/onboarding?role=creator` with role preselected.
2. Complete onboarding → lands on `/creator`; checklist reflects entered data; navigation shows only creator items.
3. Visit `/brand`, `/agency`, `/admin` → redirected back to `/creator`.
4. Second account onboards as brand with a different workspace; confirm (via SQL editor as that user, or the app) that it cannot see the creator workspace.
5. Try to reuse the creator handle from another account → "That handle is already taken."
6. Forgot password → email → `/reset-password` → new password works; old one fails.
7. Sign out → protected pages redirect to `/login`.
8. Grant admin with the service role (`insert into platform_admins (user_id) values ('<uuid>')`) → user lands on `/admin`.
9. Mobile (360–430px) pass on every screen above.
