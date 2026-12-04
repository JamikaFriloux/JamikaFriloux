# Kavelli — Product Requirements Document

**Tagline:** The business behind your creativity.
**Status:** v1.0 (Phase 1 in build) · **Owner:** Product · **Last updated:** 2026-12-04

## 1. Mission and problem

Creators run a business across a dozen disconnected tools: platform analytics apps, spreadsheets for deals, DMs for
brand negotiations, link-in-bio tools, affiliate dashboards, design apps and invoicing software. Brands face the mirror
problem: discovering credible creators, briefing them, approving content and paying them is slow and opaque.

Kavelli centralises discovery, creation, publishing, collaboration and monetisation in one premium workspace.

### Goals (12 months)
1. A creator can run their brand deals, content calendar and income tracking in Kavelli without a spreadsheet.
2. A brand can launch a campaign, shortlist creators using verified (API-sourced) metrics and manage deliverables.
3. Every metric shown is either verifiable from an official API or explicitly labelled as self-reported or demo.

### Non-goals (for now)
- Scraping platforms or using unofficial APIs. - Storing social-media passwords. - Acting as an ad network.
- Native mobile apps (responsive web first; PWA later).

## 2. Personas and account roles

| Role | Who | Primary jobs |
| --- | --- | --- |
| **Creator** | Independent creators, 1k–1M+ followers, often solo | Find paid opportunities, plan and publish content, prove reach, get paid |
| **Brand** | DTC brands, marketing teams, small businesses | Find creators, run campaigns, approve content, measure ROI, pay creators |
| **Agency** | Talent managers and influencer agencies | Manage a roster of creators, negotiate deals on their behalf, report to brands |
| **Administrator** | Kavelli staff | Trust & safety, support, verification, billing ops, feature flags |

An account (auth user) belongs to one or more **workspaces** (organizations) of kind `creator`, `brand` or `agency`, with
a member role (`owner`, `admin`, `member`, `viewer`). Platform administrator is a separate grant (see `ARCHITECTURE.md`).

## 3. Modules and requirements

Priority: **P0** = Phase 1, **P1** = next phases, **P2** = later. Phase mapping lives in `ROADMAP.md`.

### 3.1 Marketing site & landing (P0)
- Editorial landing page: hero, value for creators, value for brands, module overview, how it works, CTA, footer.
- Honest copy: integrations shown as "planned" until live. No fake logos, testimonials or user counts.
- SEO metadata, Open Graph, responsive, accessible.

### 3.2 Authentication (P0)
- Email + password sign-up with email confirmation; sign-in; sign-out; forgot/reset password.
- Session via secure HTTP-only cookies (Supabase SSR). Server-side verification on every protected request.
- Later (P1): Google/Apple OAuth sign-in, MFA (TOTP) required for admins and optional for others.

### 3.3 Onboarding (P0)
- Choose account type: creator, brand or agency (admin is not selectable).
- Creator: display name, handle (unique), primary niches, location (optional), short bio.
- Brand: company name, website, industry, company size.
- Agency: agency name, website, roster size.
- Creates workspace + owner membership + role profile atomically; then routes to the role dashboard.
- Users who have not finished onboarding are redirected to it.

### 3.4 Role-based navigation (P0)
- Navigation is derived from the user's role. Items for unbuilt modules show a "Coming soon" state, not dead links.
- Responsive shell: sidebar on desktop, sheet menu on mobile. Workspace name and account menu visible.

### 3.5 Creator dashboard (P0 initial, P1 full)
- P0: welcome, profile-completion checklist computed from real data, empty states for connected accounts, opportunities,
  calendar and earnings, and a clearly labelled demo preview of future analytics.
- P1: real metrics from connected accounts, upcoming posts, open campaign applications, payout status.

### 3.6 Brand dashboard (P0 initial, P1 full)
- P0: welcome, brand-profile checklist, empty states for campaigns, shortlists and spend; demo preview labelled.
- P1: active campaigns, applicant pipeline, content awaiting approval, spend vs budget.

### 3.7 Campaign marketplace (P1)
- Brands create campaigns (brief, deliverables, platforms, budget range, timeline, eligibility rules, usage rights).
- Creators browse/filter, apply with a pitch and rate; brands shortlist, accept, contract.
- Deliverable workflow: draft → submitted → changes requested → approved → published → verified.

### 3.8 Affiliate product discovery (P2)
- Search products from approved affiliate programs (Amazon Associates, Walmart Affiliate, TikTok Shop); save to
  collections; generate tracked links under the creator's own affiliate IDs. Earnings imported only from official reports.

### 3.9 AI content studio (P1)
- Caption, hook, script and content-idea generation; brief-to-outline; repurposing across platforms.
- Brand-safety and disclosure reminders (#ad / paid partnership). Usage metered per plan. Canva and Runway hand-off (P2).
- All AI output is editable and labelled as AI-assisted; no autoposting without explicit user action.

### 3.10 Social account connections (P1)
- OAuth connect for TikTok, YouTube, Instagram, Facebook, Pinterest, Threads, X, Snapchat (per `INTEGRATIONS.md`).
- Show granted scopes, last sync, token status; disconnect revokes and deletes tokens.

### 3.11 Content calendar & publishing (P1)
- Calendar (month/week/list), drafts, media library (Supabase Storage), scheduling, publish via official APIs where
  permitted, otherwise "reminder to post" with deep links. Campaign deliverables appear on the calendar.

### 3.12 Cross-platform analytics (P1)
- Normalised metrics (followers, reach, impressions, engagement rate, views, watch time) per account and post.
- Every metric carries a source label: `api`, `self_reported`, or `demo`. Data freshness timestamp shown.

### 3.13 Dynamic media kits (P1)
- Public, shareable media kit page with live API metrics, audience snapshot, rates, past collaborations.
- Visibility controls; PDF export; per-brand private links.

### 3.14 Revenue & payout tracking (P1 tracking, P2 payouts)
- Income ledger from campaigns, affiliate reports and manual entries (labelled manual). Invoices.
- P2: Stripe Connect Express onboarding for creators, brand payments held then released on deliverable approval.

### 3.15 Messaging & notifications (P1)
- Campaign-scoped threads between brand and creator/agency; in-app notification centre; email notifications with
  preferences. Realtime via Supabase Realtime. Reporting/blocking.

### 3.16 Subscription management (P2)
- Plans per role (e.g. Creator Free/Pro, Brand Starter/Growth, Agency). Stripe Billing, customer portal, entitlements.

### 3.17 Administrative controls (P1 basic, P2 full)
- User/workspace search, verification, suspension, campaign moderation, audit-log viewer, feature flags, integration health.

## 4. Non-functional requirements
- **Security:** RLS on every table; server-side authorization; OWASP ASVS L2 as the target; see `TESTING_AND_SECURITY.md`.
- **Privacy:** GDPR/CCPA data export and deletion; minimal OAuth scopes; documented retention per platform policy.
- **Performance:** LCP < 2.5s on 4G for landing; dashboard TTFB < 500ms p75.
- **Accessibility:** WCAG 2.2 AA.
- **Reliability:** 99.9% target post-launch; background sync jobs idempotent and retryable.
- **Configurability:** brand name, tagline and design tokens centrally configured.

## 5. Success metrics
- Activation: % of sign-ups completing onboarding (target 70%).
- Creator: % connecting ≥1 social account in week 1 (P1). Brand: time from sign-up to first published campaign (P1).
- Trust: zero incidents of cross-tenant data exposure.

## 6. Open questions
- Pricing and take rate on marketplace transactions.
- Whether agencies may act fully on behalf of creators (delegated permissions model, see ARCHITECTURE §6).
- Content moderation policy for AI studio outputs.
