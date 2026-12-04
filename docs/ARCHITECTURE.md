# Kavelli — Architecture, Database & Permission Model

## 1. System overview

```
Browser ──► Vercel (Next.js 16 App Router)
              │  src/proxy.ts           session refresh + optimistic redirects (not a security boundary)
              │  Server Components      read via Supabase client bound to the user's cookies (RLS applies)
              │  Server Actions         Zod validation → role check → RPC / query (RLS applies)
              │  Route Handlers         auth callbacks; later: OAuth callbacks, webhooks (Stripe, platforms)
              ▼
           Supabase
              ├─ Auth (email/password now; OAuth providers later)
              ├─ Postgres (RLS on every table, SECURITY DEFINER RPCs for multi-table writes)
              ├─ Storage (media library, avatars — Phase 2, bucket policies mirror table RLS)
              ├─ Vault / private schema (encrypted OAuth tokens — Phase 3)
              └─ Edge Functions / cron (platform sync jobs — Phase 3)
```

Server-only code (`import "server-only"`) is the only place a service-role key may be used, and only for jobs that
legitimately act across tenants (webhooks, sync workers, admin tooling). Request-scoped code always uses the user's session.

## 2. Tenancy model

- **User** (`auth.users` + `public.profiles`): a person. Has an `account_role` chosen at onboarding.
- **Workspace** (`public.organizations`): the tenant boundary. `kind` ∈ `creator | brand | agency`.
  All business data (campaigns, content, connections, revenue, messages…) carries an `organization_id`.
- **Membership** (`public.organization_members`): user ↔ workspace with `role` ∈ `owner | admin | member | viewer`.
- **Platform admin** (`public.platform_admins`): Kavelli staff. Granted only with the service role, never through the app.

Phase 1 creates exactly one workspace per user at onboarding. Team invitations (more members per workspace) arrive in Phase 2;
the schema already supports them.

Cross-tenant interactions (a brand viewing a creator's public media kit, a creator applying to a brand's campaign) are
modelled as explicit, narrow objects with their own policies — never by loosening workspace policies.

## 3. Phase 1 schema (implemented)

Source: `supabase/migrations/20261204000001_phase1_foundation.sql`.

| Table | Purpose | Key columns |
| --- | --- | --- |
| `profiles` | Per-user profile | `id` (= auth uid), `display_name`, `avatar_url`, `account_role` (never `admin`), `onboarding_completed_at` |
| `platform_admins` | Staff grant | `user_id`, `granted_by` |
| `organizations` | Workspace / tenant | `id`, `kind`, `name`, `created_by` |
| `organization_members` | Membership | `organization_id`, `user_id`, `role` |
| `creator_profiles` | Creator workspace details | `organization_id`, `handle` (citext, unique), `bio`, `niches[]`, `location` |
| `brand_profiles` | Brand workspace details | `organization_id`, `company_name`, `website`, `industry`, `company_size` |
| `agency_profiles` | Agency workspace details | `organization_id`, `website`, `roster_size` |
| `audit_log` | Append-only security trail | `actor_id`, `organization_id`, `action`, `metadata` |

### Functions
| Function | Kind | Purpose |
| --- | --- | --- |
| `is_platform_admin()` | definer, stable | Caller is staff |
| `is_org_member(org)` | definer, stable | Caller belongs to workspace |
| `has_org_role(org, roles[])` | definer, stable | Caller has one of the member roles |
| `shares_org_with(user)` | definer, stable | Caller and user share a workspace |
| `handle_new_user()` | trigger | Creates `profiles` row on sign-up |
| `complete_onboarding(role, display_name, workspace_name, details)` | definer RPC | Atomically creates workspace, owner membership, role profile; sets role; writes audit entry. Rejects `admin`, unauthenticated callers and repeat calls |

Helpers are `SECURITY DEFINER` with `search_path = ''` so policies can consult memberships without recursive RLS evaluation
and without search-path hijacking.

## 4. Privilege model (defence in depth)

1. **Grants (column-level).** `anon` has no table privileges. `authenticated` gets `SELECT` plus `UPDATE` on an explicit
   column list only (e.g. `profiles(display_name, avatar_url)`). No direct `INSERT`/`DELETE` on Phase 1 tables — inserts happen
   inside RPCs. Default privileges are revoked so every future table must grant explicitly.
2. **RLS policies.** Enabled on every table (asserted by test T14). Reads scoped to workspace membership; updates to
   `owner`/`admin` members.
3. **Server-side checks.** `requireUser()` / `requireRole()` in `src/lib/auth/session.ts` guard layouts, pages and actions.
4. **Client UI.** Role-based navigation is a UX convenience only.

### Permission matrix (Phase 1)

| Resource | Own (owner/admin member) | Workspace member/viewer | Other tenant | Platform admin | Anonymous |
| --- | --- | --- | --- | --- | --- |
| Own profile | read, update name/avatar | — | — | read | ✗ |
| Co-member profile | read | read | ✗ | read | ✗ |
| Workspace | read, rename | read | ✗ | read | ✗ |
| Memberships | read | read | ✗ | read | ✗ |
| Role profile | read, update allowed cols | read | ✗ | read | ✗ |
| Audit log | read (own workspace) | ✗ | ✗ | read all | ✗ |
| Platform admin grant | read own row only | — | — | read own row | ✗ |

### Application role → area mapping

| `account_role` / grant | Area | Guard |
| --- | --- | --- |
| `creator` | `/creator/*` | `requireRole("creator")` |
| `brand` | `/brand/*` | `requireRole("brand")` |
| `agency` | `/agency/*` | `requireRole("agency")` |
| platform admin | `/admin/*` | `requireRole("admin")` (checks `platform_admins`) |

A signed-in user without completed onboarding is sent to `/onboarding`; a user visiting another role's area is redirected to
their own dashboard.

## 5. Planned schema (Phase 2+) — design notes

Every table below: `organization_id` FK, RLS enabled, grants explicit, tests added in `supabase/tests/`.

| Domain | Tables | Notes |
| --- | --- | --- |
| Team | `organization_invitations` | Token hashed; accept via RPC |
| Social connections | `social_accounts` (public metadata: platform, external id, handle, scopes, status, last_synced_at), `private.social_tokens` | Tokens encrypted via Vault in a schema not exposed to PostgREST; read only by server workers. No passwords ever |
| Analytics | `metric_snapshots` (account/post, metric, value, `source` ∈ api/self_reported/demo, captured_at) | Immutable rows; source label mandatory |
| Content | `content_items`, `content_assets`, `publish_jobs` | Storage paths prefixed by `organization_id` for bucket policies |
| Media kits | `media_kits`, `media_kit_shares` | Public read only through a `security_invoker` view exposing whitelisted columns of published kits |
| Marketplace | `campaigns`, `campaign_deliverables`, `campaign_applications`, `contracts` | Applications readable by the applying creator workspace and the campaign's brand workspace |
| Affiliate | `affiliate_programs`, `affiliate_links`, `affiliate_earnings` | Earnings imported from official reports, `source` labelled |
| Revenue | `income_entries`, `invoices`, `payouts` | Stripe IDs only; no card data |
| Messaging | `threads`, `thread_participants`, `messages`, `notifications`, `notification_preferences` | Participants by workspace; Realtime with RLS |
| Billing | `subscriptions`, `entitlements` | Written only by Stripe webhook (service role) |
| Agency | `agency_relationships` (agency_org, creator_org, scopes[], status) | Creator workspace must accept; scoped delegated access via helper `has_delegated_scope(org, scope)` |
| Admin | `feature_flags`, `moderation_actions` | Admin-only |

## 6. Agency delegation (proposed)

Agencies never become members of a creator workspace by default. Instead, a creator workspace grants an agency workspace a
relationship with explicit scopes (`campaigns:apply`, `calendar:write`, `analytics:read`, …). Policies on scoped tables add
`or public.has_delegated_scope(organization_id, '<scope>')`. Revocable at any time by the creator; every delegated action is
audit-logged with both workspace IDs.

## 7. Application structure

```
src/
  app/
    (marketing)/page.tsx              landing
    (auth)/login, signup, forgot-password, reset-password
    auth/callback, auth/confirm, auth/signout   route handlers
    onboarding/                        role selection + details (server action → complete_onboarding RPC)
    (app)/layout.tsx                   authenticated shell (requireOnboardedUser)
    (app)/creator|brand|agency|admin/  role areas, each guarded by requireRole
    dashboard/route                    resolves the user's home and redirects
  components/ui                        shadcn-style primitives
  components/brand, layout, marketing, dashboard
  config/brand.ts                      central brand constants
  styles/tokens.css                    central design tokens
  lib/supabase                         browser/server/proxy clients, env handling
  lib/auth                             session + role guards
  lib/navigation.ts                    role-based navigation model
  lib/validation                       Zod schemas
  lib/demo-data.ts                     the only source of sample numbers (labelled)
  proxy.ts                             session refresh + optimistic redirects
supabase/migrations, supabase/tests
```
