# CLAUDE.md — Kavelli permanent project instructions

Kavelli is a premium creator-economy SaaS ("The business behind your creativity.").
These rules apply to every change in this repository. Read `docs/` before starting work on a module.

## Source of truth

| Topic | Document |
| --- | --- |
| Product scope, personas, modules | `docs/PRD.md` |
| Database schema, tenancy, RLS, permissions | `docs/ARCHITECTURE.md` + `supabase/migrations/` |
| Design tokens, components, voice | `docs/DESIGN_SYSTEM.md` |
| Phases and exit criteria | `docs/ROADMAP.md` |
| Third-party APIs, approvals, scopes | `docs/INTEGRATIONS.md` |
| Testing and security standards | `docs/TESTING_AND_SECURITY.md` |

If code and docs disagree, fix one of them in the same change.

## Stack

- Next.js 16 (App Router, TypeScript strict, `src/` layout). Middleware is `src/proxy.ts` (Next 16 renamed `middleware` → `proxy`).
- Tailwind CSS v4 + shadcn/ui-style components in `src/components/ui` (Radix + CVA). `components.json` is present for the shadcn CLI.
- Supabase (Postgres, Auth, Storage) via `@supabase/ssr`. Clients live in `src/lib/supabase/`.
- Stripe / Stripe Connect: **not yet integrated** (Phase 5). Vercel for deployment.
- Tests: Vitest (unit/component), plain-SQL RLS tests against Postgres (`npm run test:db`), Playwright (e2e).

## Phase gate

We are in **Phase 1** (landing, auth, onboarding, role-based navigation, initial creator and brand dashboards).
Do **not** build Phase 2+ features until Phase 1 is tested and the user has reviewed it. Future modules appear in
navigation only as clearly marked "Coming soon" entries (see `src/lib/navigation.ts`).

## Non-negotiable rules

1. **No fabricated integrations, analytics or payments.** If something is not wired to a real API, the UI must say so.
   Any sample numbers must come from `src/lib/demo-data.ts` and be rendered inside `<DemoDataNotice>` / with a "Demo data" badge.
2. **Secrets stay server-side.** Only `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_ANON_KEY` (publishable) may be
   exposed to the browser. Service-role keys, OAuth client secrets and Stripe keys are server-only env vars, imported only
   from files that start with `import "server-only"`. Never commit `.env*` files other than `.env.example`.
3. **Never store social-media passwords.** Social accounts connect via official OAuth only. Tokens are stored encrypted
   (Supabase Vault / private schema), never in a table readable by the `authenticated` role.
4. **Tenant isolation.** Every business row belongs to an `organization` (workspace). Every table has RLS enabled with
   policies written against helper functions (`is_org_member`, `has_org_role`, `is_platform_admin`). New tables without RLS
   policies and a test in `supabase/tests/` will not be merged.
5. **Server-side authorization.** UI hiding is never the security boundary. Protected layouts call `requireUser` /
   `requireRole` (`src/lib/auth/session.ts`); server actions re-validate input with Zod and re-check the role.
   `src/proxy.ts` only refreshes sessions and does optimistic redirects.
6. **Admins are never self-assigned.** Platform admin is granted only by inserting into `platform_admins` with the service
   role. Onboarding accepts `creator | brand | agency` only.
7. **Brand and tokens are central.** Product name, tagline and copy constants live in `src/config/brand.ts`. Colors, radii,
   shadows and fonts live in `src/styles/tokens.css`. Do not hard-code hex values or the word "Kavelli" in components.

## Conventions

- Server Components by default; add `"use client"` only where interactivity requires it.
- Data mutations: server actions in `actions.ts` next to the route, returning `{ ok: true } | { ok: false, error }`.
- Validation schemas in `src/lib/validation/`. Reuse them on client (UX) and server (authority).
- Route groups: `(marketing)`, `(auth)`, `(app)`. Role areas: `/creator`, `/brand`, `/agency`, `/admin`.
- Imports use the `@/` alias for `src/`.
- Accessibility: semantic HTML, labelled inputs, visible focus rings, `prefers-reduced-motion` respected, AA contrast.
- Mobile first: every screen must work at 360px wide.

## Workflow

- Work incrementally. After each feature: `npm run typecheck && npm run lint && npm test` (and `npm run test:db` when SQL
  changes, `npm run test:e2e` when routes/UI change).
- Schema changes are new numbered files in `supabase/migrations/`; never edit an applied migration.
- Update the relevant doc in `docs/` with each change, and tick items in `docs/ROADMAP.md`.
- Commit messages: imperative mood, scoped (`auth: add password reset`).
