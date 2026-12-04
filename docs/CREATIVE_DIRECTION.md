# Kavelli Creative Direction

> **v2 — 2026-12-04.** Replaces the earlier "premium editorial" direction, which the product owner rejected as too
> corporate, generic and tech-focused. This is a visual redesign only: functionality, database architecture and
> application requirements are unchanged. Process rules live in `CLAUDE.md` → "Mandatory creative design workflow".

## Personality
Kavelli is **cute, bubbly, pretty, playful, youthful and personality-driven**: a trendy lifestyle brand, a Pinterest
aesthetic, playful beauty branding and a modern creative studio combined. It should be instantly recognizable, visually
memorable and genuinely fun to use.

## Visual language
- **Palette:** bubblegum pink, pastel lavender, butter yellow, warm cream, hot pink.
- **Typography:** oversized, chunky, rounded, bubbly display type (candidates: Fredoka, Baloo 2, Bricolage Grotesque)
  paired with clean, readable body text (Nunito).
- **Wordmark:** playful custom "Kavelli" wordmark.
- **Shapes:** organic blobs, wavy section transitions, rounded pill-shaped buttons.
- **Decoration:** floating stickers, hearts, stars, sparkles and hand-drawn doodles.
- **Imagery:** realistic, diverse content-creator lifestyle photography; scrapbook-style collages; layered, overlapping photos.
- **Layout:** creative, asymmetric layouts with personality.
- **Motion:** playful animations and hover effects (wiggles, floats, bounces), respecting `prefers-reduced-motion`.

## Voice
- Hero headline: **Cute content. Serious business.**
- Supporting copy: *Land brand deals, create scroll-stopping content, manage your socials and get paid. Your entire creator
  business just got a whole lot cuter.*
- Primary CTA: **Let's get paid** · Secondary CTA: **Explore Kavelli**
- Fun and confident, never jargon-heavy. Honesty rules still apply: no invented user counts, testimonials, partner logos,
  or claims about features that are not live.

## Absolutely no
Corporate SaaS aesthetic · dark purple gradients · generic dashboard screenshots as the main hero · boring symmetrical
layouts · thin, overly sophisticated typography · plain white sections with repetitive feature cards · futuristic technology
imagery · generic AI illustrations · anything that looks like every other AI-coded startup.

## Concept log
| Surface | Canva asset | Status |
| --- | --- | --- |
| Landing concept 1 — Bubblegum pink & playful (mockup image) | media `MAHczgQpZ4k` | Awaiting approval |
| Landing concept 2 — Pastel scrapbook (mockup image) | media `MAHczrt7LE4` | Awaiting approval |
| Landing concept 3 — Colorful retro (mockup image) | media `MAHczvWrqTg` | Awaiting approval |
| Sticker & doodle set | media `MAHczv4_Cgw` | Awaiting approval |
| (rejected v1) Editorial landing concept | design `DAHcymwacd0` + media `MAHcyoognQU`, `MAHcytu11Bs`, `MAHcygobk0Q` | Rejected — too corporate |
| (failed) Editable bubblegum layouts | designs `DAHczk_KsFo`, `DAHczmMYTxg`, `DAHcylT0acE` | Generated blank |

### Notes for implementation (after approval)
- Concepts 2–3 were produced as Canva **mockup images**, not editable Canva layouts: full-page layout generation returned
  blank designs while the Canva Free AI allowance was exhausted (it resets on the 1st of each month).
- Mockup text contains invented claims that must not ship: "Trusted by 20,000+ creators", "Instant payouts". Replace with
  honest copy.
- Exporting assets needs network access to `export-download.canva.com` (currently blocked in this cloud environment).
- `docs/DESIGN_SYSTEM.md` and `src/styles/tokens.css` still describe the v1 editorial system and will be rewritten from the
  approved concept.
