# Kavelli Creative Direction

Kavelli should feel like a **premium lifestyle and creator brand**, not a technology company: intentionally art-directed,
professionally branded and custom-designed. Process rules live in `CLAUDE.md` → "Mandatory creative design workflow".

## Direction
- Feminine-inspired but inclusive; editorial, sophisticated, playful and engaging.
- Palette: soft blush, warm cream, muted lavender, deep berry, dark plum (tokens in `src/styles/tokens.css`).
- Elegant serif display typography (Fraunces) paired with clean, readable sans body text (DM Sans).
- Diverse, realistic lifestyle and creator imagery: real-feeling people, homes, studios, natural light.
- Asymmetrical layouts, overlapping elements, magazine-style compositions; generous whitespace.
- Subtle animation and polished micro-interactions; one identity across desktop and mobile.

## Strictly avoid
- Generic AI-generated SaaS layouts; cookie-cutter dashboards.
- Excessive gradients and glow effects.
- Robotic or futuristic illustration.
- Excessive cards and repetitive grids.
- Corporate stock photography.
- Technical jargon in customer copy (e.g. "RLS", "OAuth", "API" on marketing pages).
- Emoji-heavy interfaces.

## Audit of the Phase 1 build against this direction (2026-12-04)
The Phase 1 screens were built before this workflow existed and are **not yet Canva-approved**. Known gaps:
- Landing page leans on gradient washes (`bg-hero`, `bg-berry-gradient`) and a 12-card module grid — both on the avoid list.
- No photography or illustration; the hero uses an interface mock instead of lifestyle imagery.
- Marketing copy mentions "OAuth" and "official sign-in"/database isolation phrasing that should be simplified.
- Auth panel uses a full gradient background.
These will be redesigned from approved Canva concepts.

## Concept log
| Surface | Canva design / asset | Status |
| --- | --- | --- |
| Landing page — concept A (5 sections) | Canva design `DAHcymwacd0` | Awaiting approval |
| Hero photo — creator filming in home studio | Canva media `MAHcyoognQU` | Awaiting approval |
| Brand photo — founder in product studio | Canva media `MAHcytu11Bs` | Awaiting approval |
| Flat-lay — creator workspace | Canva media `MAHcygobk0Q` | Awaiting approval |
| (discarded) first layout attempt | Canva design `DAHcylT0acE` | Generated blank; superseded |

### Notes on concept A before implementation
- Copy to tighten when implementing: remove "Mambard Curtain" placeholder text; replace vague lines ("A brighter tomorrow").
- Claims that must not ship until true: "simple, secure payments" (Phase 5) and "You can take it with you" (data export, Phase 6).
  Implement as roadmap-honest wording.
- Exporting assets requires network access to `export-download.canva.com`, which this cloud environment currently blocks.
