import { expect, test } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";

test.describe("landing page", () => {
  test("renders the brand promise and honest module statuses", async ({ page }) => {
    await page.goto("/");
    await expect(page.getByRole("heading", { level: 1 })).toContainText("The business behind your");
    await expect(page.getByText("On the roadmap").first()).toBeVisible();
    await expect(page.getByText(/Each one goes live only after the platform reviews and approves/)).toBeVisible();
    await expect(page.getByRole("link", { name: /Start as a creator/ })).toHaveAttribute("href", "/signup?role=creator");
    await expect(page.getByRole("link", { name: /I represent a brand/ })).toHaveAttribute("href", "/signup?role=brand");
  });

  test("has no serious accessibility violations", async ({ page }) => {
    await page.goto("/");
    const results = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa"]).analyze();
    const serious = results.violations.filter((v) => ["serious", "critical"].includes(v.impact ?? ""));
    expect(serious.map((v) => `${v.id}: ${v.nodes.map((n) => n.target).join(", ")}`)).toEqual([]);
  });

  test("does not overflow horizontally", async ({ page }) => {
    await page.goto("/");
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
    expect(overflow).toBeLessThanOrEqual(0);
  });

  test("sends security headers", async ({ request }) => {
    const res = await request.get("/");
    expect(res.headers()["x-frame-options"]).toBe("DENY");
    expect(res.headers()["x-content-type-options"]).toBe("nosniff");
    expect(res.headers()["x-powered-by"]).toBeUndefined();
  });
});

test.describe("auth pages", () => {
  for (const path of ["/login", "/signup", "/forgot-password"]) {
    test(`${path} is accessible and flags missing configuration`, async ({ page }) => {
      await page.goto(path);
      await expect(page.getByText(/Supabase is not configured/)).toBeVisible();
      const results = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa"]).analyze();
      expect(results.violations.filter((v) => ["serious", "critical"].includes(v.impact ?? "")).map((v) => v.id)).toEqual([]);
    });
  }

  test("sign-up validates on the server and keeps the email", async ({ page }) => {
    await page.goto("/signup?role=brand");
    await expect(page.getByText("Let's set up your brand workspace.")).toBeVisible();
    await page.getByLabel("Email").fill("ava@studio.com");
    await page.getByLabel("Password").fill("short");
    await page.getByRole("button", { name: "Create account" }).click();
    await expect(page.getByText(/Use at least 10 characters/)).toBeVisible();
    await expect(page.getByText(/Please accept the terms/)).toBeVisible();
    await expect(page.getByLabel("Email")).toHaveValue("ava@studio.com");
  });

  test("sign-in reports the missing backend instead of pretending to work", async ({ page }) => {
    await page.goto("/login");
    await page.getByLabel("Email").fill("ava@studio.com");
    await page.getByLabel("Password").fill("whatever123");
    await page.getByRole("button", { name: "Sign in" }).click();
    await expect(page.getByRole("alert").filter({ hasText: /./ })).toContainText(/not configured/);
  });

  test("login ignores off-site next parameters", async ({ page }) => {
    await page.goto("/login?next=https://evil.example");
    await expect(page.locator('input[name="next"]')).toHaveValue("/dashboard");
  });
});

test.describe("authorization guards", () => {
  for (const path of ["/creator", "/brand", "/agency", "/admin", "/onboarding", "/dashboard", "/reset-password"]) {
    test(`${path} redirects anonymous visitors to sign-in`, async ({ page }) => {
      await page.goto(path);
      await expect(page).toHaveURL(/\/login/);
    });
  }

  test("sign-out rejects GET and cross-origin POST", async ({ request }) => {
    expect((await request.get("/auth/signout")).status()).toBe(405);
    const res = await request.post("/auth/signout", { headers: { origin: "https://evil.example" }, maxRedirects: 0 });
    expect(res.status()).toBe(403);
  });

  test("auth callback without a code fails closed", async ({ page }) => {
    await page.goto("/auth/callback?next=/creator");
    await expect(page).toHaveURL(/\/login\?error=link/);
    await expect(page.getByRole("alert").filter({ hasText: /./ })).toContainText(/invalid or has expired/);
  });
});
