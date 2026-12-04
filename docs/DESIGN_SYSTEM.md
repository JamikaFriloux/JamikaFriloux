# Kavelli Design System

Premium, editorial, feminine-inspired but inclusive. Warm rather than corporate. Calm, generous and precise.

**Sources of truth:** tokens in `src/styles/tokens.css` → mapped to Tailwind utilities in `src/app/globals.css`
(`@theme inline`) → primitives in `src/components/ui` → product components in `src/components/{brand,layout,dashboard,marketing,forms}`.
Brand strings live in `src/config/brand.ts`. ESLint rejects hard-coded hex colors; a unit test rejects the hard-coded brand name.

## 1. Color

| Token | Value | Use |
| --- | --- | --- |
| `cream-50 / 100 / 200` | `#fffcf8` `#fbf6f0` `#f4ebe0` | Surfaces, page background, muted fills |
| `blush-50…300` | `#fdf3f4` → `#e8a5b5` | Accents, highlights, creator-facing warmth. **Decorative only** on cream (fails text contrast) |
| `lavender-50…300` | `#f6f2fc` → `#bfa9e2` | Secondary actions, info, **demo-data framing** |
| `berry-400…700` | `#b94a78` → `#6f1c40` | Primary actions, links, emphasis. `berry-400` is the lightest berry allowed for text |
| `plum-600…900` | `#5b3157` → `#2a1428` | Text, dark editorial panels |

Semantic roles (use these first): `background`, `foreground`, `surface`, `muted`, `muted-foreground`, `primary`, `primary-hover`,
`secondary`, `accent`, `border`, `input`, `ring`, `destructive`, `success`, `warning`, `demo`.

Signature gradients: `bg-hero` (soft blush/lavender radial wash on cream) and `bg-berry-gradient` (berry → plum).

**Contrast rules:** body text uses `foreground` or `muted-foreground` (≥ 4.5:1 on cream). Large display text may use `primary`
or `berry-400`. Never set text in `blush-*` or `lavender-*` on light backgrounds. axe runs in e2e tests.

A dark theme is defined under `.dark` but not yet exposed (planned with settings in Phase 2).

## 2. Typography

| Role | Family | Notes |
| --- | --- | --- |
| Display (`font-display`) | Fraunces (variable, optical sizing) | h1–h3, numbers, editorial moments; italic in berry for emphasis (e.g. *creativity.*) |
| Body/UI (`font-sans`) | DM Sans | All UI text, labels, forms |

Scale (mobile → desktop): Hero `text-5xl → text-7xl`, Section `text-4xl → text-5xl`, Page title `text-4xl → text-5xl`,
Card title `text-lg`, Body `text-base/relaxed`, Meta `text-sm`/`text-xs`. Eyebrows: `text-sm uppercase tracking-[0.18em] text-berry-600`.
Use `text-balance` on headlines.

## 3. Shape, space, elevation

- Radii: `rounded-sm` 10px (small chips), `rounded-md` 14px (inputs, alerts), `rounded-lg` 20px (tiles), `rounded-xl` 28px (cards, panels),
  `rounded-full` for buttons, pills, avatars, nav items.
- Spacing: generous. Section padding `py-20 lg:py-28`; card padding `p-6` (`p-8–10` for feature panels); page gutter `px-5 sm:px-8`.
- Shadows are plum-tinted, never grey: `shadow-soft` (resting), `shadow-lift` (hover/raised, overlays).
- Borders: 1px `border-border`; dashed 2px lavender for demo-data regions only.

## 4. Motion

- Easing `ease-soft` (`cubic-bezier(.22,1,.36,1)`); durations 150 / 250 / 500ms.
- Patterns: `animate-rise` for page intros; hover lift `hover:-translate-y-0.5 hover:shadow-lift`; button press `active:scale-[0.98]`;
  sheet slide-in for mobile nav.
- `prefers-reduced-motion` sets durations to 0 via tokens.

## 5. Components

| Component | File | Notes |
| --- | --- | --- |
| Button | `ui/button.tsx` | Variants: default (berry), secondary (lavender), outline, ghost, link, destructive. Sizes sm/default/lg/icon. Pill-shaped. `asChild` for links |
| Card | `ui/card.tsx` | `rounded-xl`, surface, soft shadow |
| Input / Textarea / NativeSelect | `ui/input.tsx` | 44px min height, cream fill, berry focus ring, `aria-invalid` styling |
| Label | `ui/label.tsx` | Radix label |
| Badge | `ui/badge.tsx` | default, lavender, berry, outline, demo |
| Alert | `ui/alert.tsx` | info/error/success; error uses `role="alert"` |
| Sheet | `ui/sheet.tsx` | Radix Dialog, left drawer for mobile nav |
| Logo | `brand/logo.tsx` | Monogram + wordmark from `brand.name` |
| DemoBadge / DemoDataNotice | `brand/demo.tsx` | **Mandatory** wrapper for any sample data |
| ComingSoonPill | `brand/demo.tsx` | "Soon · P{n}" for roadmap items |
| FormField / SubmitButton / FormMessage | `forms/` | Wires labels, hints, errors and `aria-describedby`; pending states |
| AppShell / SideNav / MobileNav | `layout/` | Role-based navigation; coming-soon items are non-interactive |
| Welcome / ChecklistCard / ModuleEmptyState / DemoPreview | `dashboard/` | Dashboard building blocks |

New primitives may be added via the shadcn CLI (`components.json` is configured), then restyled to tokens.

## 6. Content and voice

- Warm, confident, plain English. Speak to creators as business owners.
- **Honesty is a design rule:** label demo data, say "Coming in phase N" rather than hiding gaps, describe integrations as planned
  until they are approved and live. No fake logos, testimonials, user counts or partner claims.
- Errors explain what to do next and never reveal whether an account exists.

## 7. Accessibility checklist (every screen)

Semantic landmarks and one `h1` · labelled controls · visible focus (`ring-ring`) · 44px touch targets · AA contrast · skip link ·
works at 360px · keyboard-operable dialogs · decorative icons `aria-hidden` · meaningful `aria-current`/`aria-disabled`.
