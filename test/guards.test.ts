/**
 * Repository guard rails (see CLAUDE.md "Non-negotiable rules"). These scan source files so
 * regressions fail CI instead of relying on review.
 */
import { readFileSync, readdirSync, statSync } from "node:fs";
import path from "node:path";

const SRC = path.resolve(__dirname, "../src");

function files(dir: string): string[] {
  return readdirSync(dir).flatMap((f) => {
    const p = path.join(dir, f);
    return statSync(p).isDirectory() ? files(p) : /\.(ts|tsx)$/.test(f) && !/\.test\.tsx?$/.test(f) ? [p] : [];
  });
}
const all = files(SRC).map((p) => ({ p: path.relative(SRC, p), src: readFileSync(p, "utf8") }));

describe("guard rails", () => {
  it("demo data is only imported by approved preview components", () => {
    const allowed = new Set(["components/brand/demo.tsx", "components/dashboard/demo-preview.tsx", "app/(app)/creator/page.tsx", "app/(app)/brand/page.tsx"]);
    const offenders = all.filter((f) => /from "@\/lib\/demo-data"/.test(f.src) && !allowed.has(f.p)).map((f) => f.p);
    expect(offenders).toEqual([]);
  });

  it("pages that import demo metrics also render them through DemoPreview", () => {
    for (const f of all.filter((x) => x.p.startsWith("app/") && /PreviewMetrics/.test(x.src))) {
      expect(f.src, f.p).toMatch(/<DemoPreview/);
    }
  });

  it("no secret-looking env vars are exposed with NEXT_PUBLIC_", () => {
    const bad = all.filter((f) => /NEXT_PUBLIC_[A-Z_]*(SECRET|SERVICE_ROLE|PRIVATE)/.test(f.src)).map((f) => f.p);
    expect(bad).toEqual([]);
  });

  it("server-only secrets are referenced only from server-only modules", () => {
    for (const f of all.filter((x) => /process\.env\.(SUPABASE_SERVICE_ROLE_KEY|STRIPE_SECRET_KEY|STRIPE_WEBHOOK_SECRET)/.test(x.src))) {
      expect(f.src, f.p).toMatch(/import "server-only"/);
    }
  });

  it("client components never import the server Supabase client or session helpers", () => {
    const offenders = all
      .filter((f) => /^["']use client["']/.test(f.src.trimStart()))
      .filter((f) => /@\/lib\/supabase\/server|@\/lib\/auth\/session/.test(f.src))
      .map((f) => f.p);
    expect(offenders).toEqual([]);
  });

  it("every role-area layout enforces requireRole server-side", () => {
    for (const area of ["creator", "brand", "agency", "admin"]) {
      const layout = readFileSync(path.join(SRC, `app/(app)/${area}/layout.tsx`), "utf8");
      const page = readFileSync(path.join(SRC, `app/(app)/${area}/page.tsx`), "utf8");
      expect(layout).toContain(`requireRole("${area}")`);
      expect(page).toContain(`requireRole("${area}")`);
    }
  });

  it("brand name is not hard-coded outside the brand config", () => {
    const offenders = all.filter((f) => f.p !== "config/brand.ts" && /Kavelli/.test(f.src.replace(/\/\/.*|\/\*[\s\S]*?\*\//g, ""))).map((f) => f.p);
    expect(offenders).toEqual([]);
  });

  it("no password fields for social platforms exist", () => {
    const offenders = all.filter((f) => /(instagram|tiktok|youtube|facebook)[_-]?password/i.test(f.src)).map((f) => f.p);
    expect(offenders).toEqual([]);
  });
});
