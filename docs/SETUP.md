# Kavelli — Local setup & deployment

> This repository's root `README.md` is the owner's GitHub profile README and is intentionally left untouched.
> Project documentation lives in `CLAUDE.md` and `docs/`.

## Requirements
Node 22+, npm 10+. Optional: PostgreSQL 15+ binaries (for `npm run test:db`), a Supabase project.

## Run the UI without a backend
```bash
npm install
npm run dev
```
The landing page works fully. Auth screens show a "Supabase is not configured" notice and protected routes redirect to sign-in.

## Connect Supabase
1. Create a project at supabase.com. Apply the migration in `supabase/migrations/` (SQL editor, or `npx supabase link && npx supabase db push`).
2. Auth → URL configuration: Site URL = your app URL; add `<app-url>/auth/callback` and `<app-url>/auth/confirm` to Redirect URLs.
3. Auth → Providers → Email: keep "Confirm email" on; set minimum password length 10; enable leaked-password protection if available.
4. Configure custom SMTP before launch (the built-in sender is rate-limited).
5. `cp .env.example .env.local` and fill `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, `NEXT_PUBLIC_SITE_URL`.
6. Grant yourself admin (optional), in the SQL editor: `insert into public.platform_admins (user_id) values ('<your auth user id>');`

## Deploy to Vercel
Import the repo, set the same three public env vars per environment (Preview and Production use different Supabase projects),
and add each deployment URL to Supabase's redirect allow-list.

## Rebranding
Edit `src/config/brand.ts` (name, tagline, copy) and `src/styles/tokens.css` (palette, fonts, radii, shadows, motion).
Fonts are loaded in `src/app/layout.tsx`.
