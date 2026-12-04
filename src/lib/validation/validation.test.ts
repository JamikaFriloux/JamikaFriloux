import { signInSchema, signUpSchema, resetPasswordSchema } from "./auth";
import { onboardingFormToObject, onboardingSchema, toOnboardingRpcArgs } from "./onboarding";

describe("auth schemas", () => {
  it("normalises email", () => {
    const r = signInSchema.parse({ email: "  Ava@Studio.COM ", password: "x" });
    expect(r.email).toBe("ava@studio.com");
  });
  it("enforces password strength and terms on sign-up", () => {
    expect(signUpSchema.safeParse({ email: "a@b.co", password: "short1", acceptTerms: "on" }).success).toBe(false);
    expect(signUpSchema.safeParse({ email: "a@b.co", password: "onlyletterslong", acceptTerms: "on" }).success).toBe(false);
    expect(signUpSchema.safeParse({ email: "a@b.co", password: "goodpassword1" }).success).toBe(false);
    expect(signUpSchema.safeParse({ email: "a@b.co", password: "goodpassword1", acceptTerms: "on" }).success).toBe(true);
  });
  it("requires matching passwords on reset", () => {
    const r = resetPasswordSchema.safeParse({ password: "goodpassword1", confirmPassword: "goodpassword2" });
    expect(r.success).toBe(false);
    expect(r.error?.issues[0]?.path).toEqual(["confirmPassword"]);
  });
});

const form = (entries: [string, string][]) => {
  const f = new FormData();
  for (const [k, v] of entries) f.append(k, v);
  return f;
};

describe("onboarding schema", () => {
  it("accepts a valid creator and normalises the handle", () => {
    const obj = onboardingFormToObject(form([
      ["role", "creator"], ["displayName", "Ava Rose"], ["workspaceName", "Ava Studio"],
      ["handle", "@Ava.Rose"], ["niches", "Beauty"], ["niches", "Travel"], ["bio", ""],
    ]));
    const r = onboardingSchema.parse(obj);
    expect(r.role).toBe("creator");
    if (r.role === "creator") {
      expect(r.handle).toBe("ava.rose");
      expect(r.niches).toEqual(["Beauty", "Travel"]);
      expect(r.bio).toBeUndefined();
    }
  });

  it("rejects admin and unknown roles", () => {
    expect(onboardingSchema.safeParse({ role: "admin", displayName: "x", workspaceName: "x" }).success).toBe(false);
    expect(onboardingSchema.safeParse({ role: "superuser", displayName: "x", workspaceName: "x" }).success).toBe(false);
  });

  it("validates creator handle and niche limits", () => {
    const base = { role: "creator", displayName: "A", workspaceName: "A" };
    expect(onboardingSchema.safeParse({ ...base, handle: "no spaces", niches: ["Beauty"] }).success).toBe(false);
    expect(onboardingSchema.safeParse({ ...base, handle: "ok_handle", niches: [] }).success).toBe(false);
    expect(onboardingSchema.safeParse({ ...base, handle: "ok_handle", niches: ["NotANiche"] }).success).toBe(false);
    expect(onboardingSchema.safeParse({
      ...base, handle: "ok_handle", niches: ["Beauty", "Fashion", "Food", "Tech", "Music", "Travel"],
    }).success).toBe(false);
  });

  it("normalises and validates brand websites", () => {
    const base = { role: "brand", displayName: "B", workspaceName: "Bloom", industry: "Technology", companySize: "11-50" };
    const ok = onboardingSchema.parse({ ...base, website: "bloom.example" });
    expect(ok.role === "brand" && ok.website).toBe("https://bloom.example");
    expect(onboardingSchema.safeParse({ ...base, website: "javascript:alert(1)" }).success).toBe(false);
    expect(onboardingSchema.safeParse({ ...base, website: "" }).success).toBe(true);
    expect(onboardingSchema.safeParse({ ...base, companySize: "huge" }).success).toBe(false);
  });

  it("maps to RPC arguments with snake_case details", () => {
    const args = toOnboardingRpcArgs(onboardingSchema.parse({
      role: "brand", displayName: "B", workspaceName: "Bloom", industry: "Technology", companySize: "11-50",
    }));
    expect(args).toEqual({
      p_role: "brand", p_display_name: "B", p_workspace_name: "Bloom",
      p_details: { website: null, industry: "Technology", company_size: "11-50" },
    });
  });
});
