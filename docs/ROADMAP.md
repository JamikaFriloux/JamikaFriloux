# Kavelli Development Roadmap

Each phase ends with a **gate**: all exit criteria met, tests green, docs updated, and an explicit review by the product owner.
No work on the next phase starts before the gate is passed. Phase numbers are mirrored in `src/config/modules.ts` and
`src/lib/navigation.ts` ("Soon · P{n}").

## Phase 0 — Foundations ✅
- [x] PRD, CLAUDE.md, architecture & permission model, design system, roadmap, integrations register, testing & security standards
- [x] Next.js 16 + TypeScript + Tailwind v4 + shadcn-style primitives; central brand config and design tokens
- [x] Supabase schema with RLS, onboarding RPC, RLS test harness

## Phase 1 — Front door & dashboards 🟡 (built, awaiting review)
- [x] Editorial landing page (honest module statuses, planned integrations, trust section)
- [x] Auth: sign-up with email confirmation, sign-in, sign-out (POST + origin check), forgot/reset password, PKCE callback, token-hash confirm
- [x] Onboarding: creator / brand / agency (admin not selectable), atomic workspace creation via RPC
- [x] Role-based navigation and responsive app shell; server-side role guards on every area
- [x] Initial creator and brand dashboards (real checklist from DB, honest empty states, labelled demo preview); agency/admin placeholders
- [x] Tests: unit, component, guard-rail, server-action, RLS (Postgres), e2e + axe (desktop & mobile)
- [ ] **Staging verification with a real Supabase project** (see `TESTING_AND_SECURITY.md` §5) — requires project keys
- [ ] **Product-owner review**

**Exit criteria:** a new user can sign up, confirm email, onboard as creator or brand, land on the correct dashboard, cannot reach
other role areas, and cannot read another workspace's data; all automated suites pass.

## Phase 2 — Collaboration core
- Account settings (profile, avatar via Storage, password, delete account), workspace settings, team invitations
- Campaign marketplace: brief builder, creator browse/filter, applications, shortlist, accept; deliverable workflow
- Public creator profile view for brands (whitelisted columns, opt-in)
- Messaging (campaign threads) and notification centre (in-app + email), Supabase Realtime
- Admin basics: account search, verification, suspension, moderation queue, audit-log viewer
- MFA (TOTP) required for admins; Google sign-in

## Phase 3 — Connected data
- Social OAuth connections (start with YouTube, then Instagram/Facebook, TikTok, Pinterest; others as approved)
- Encrypted token storage (Vault), background sync workers, rate-limit handling, integration health dashboard
- Cross-platform analytics with source labels and freshness; dynamic public media kits + PDF export

## Phase 4 — Create & publish
- AI content studio (captions, hooks, scripts, repurposing) with usage metering and disclosure reminders
- Content calendar, media library, scheduling and publishing via approved APIs (reminder flow where publishing isn't permitted)
- Canva and Runway hand-off integrations

## Phase 5 — Monetisation
- Revenue ledger, invoices; Stripe Connect Express onboarding and payouts on deliverable approval
- Subscriptions and entitlements (Stripe Billing, customer portal)
- Affiliate product discovery and links (Amazon Associates, Walmart, TikTok Shop) subject to program approval

## Phase 6 — Agencies & scale
- Agency ↔ creator delegated access with scopes (see ARCHITECTURE §6), roster management, client reports
- Advanced admin (feature flags, system activity), performance hardening, PWA, data export/deletion self-service, SOC 2 readiness

## Long-lead dependencies to start early
Platform app reviews take weeks to months (see `INTEGRATIONS.md`). Begin developer-account registration, privacy policy, terms,
and demo-video preparation during Phase 2 so Phase 3 isn't blocked.
