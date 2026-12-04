import { canAccessArea, isGuestOnlyPath, isProtectedPath, resolveHomePath, type AccessContext } from "./access";

const ctx = (o: Partial<AccessContext>): AccessContext => ({ accountRole: null, onboarded: false, isPlatformAdmin: false, ...o });

describe("resolveHomePath", () => {
  it("sends users who haven't onboarded to onboarding", () => {
    expect(resolveHomePath(ctx({}))).toBe("/onboarding");
    expect(resolveHomePath(ctx({ accountRole: "creator", onboarded: false }))).toBe("/onboarding");
  });
  it("routes each role to its home", () => {
    expect(resolveHomePath(ctx({ accountRole: "creator", onboarded: true }))).toBe("/creator");
    expect(resolveHomePath(ctx({ accountRole: "brand", onboarded: true }))).toBe("/brand");
    expect(resolveHomePath(ctx({ accountRole: "agency", onboarded: true }))).toBe("/agency");
  });
  it("routes platform admins to /admin", () => {
    expect(resolveHomePath(ctx({ isPlatformAdmin: true }))).toBe("/admin");
  });
  it("never treats an 'admin' account_role as an admin grant", () => {
    expect(resolveHomePath(ctx({ accountRole: "admin", onboarded: true }))).toBe("/onboarding");
  });
});

describe("canAccessArea", () => {
  const creator = ctx({ accountRole: "creator", onboarded: true });
  it("allows only the matching role", () => {
    expect(canAccessArea("creator", creator)).toBe(true);
    expect(canAccessArea("brand", creator)).toBe(false);
    expect(canAccessArea("agency", creator)).toBe(false);
    expect(canAccessArea("admin", creator)).toBe(false);
  });
  it("requires onboarding", () => {
    expect(canAccessArea("creator", ctx({ accountRole: "creator", onboarded: false }))).toBe(false);
  });
  it("admin area requires the platform grant, not the account_role", () => {
    expect(canAccessArea("admin", ctx({ accountRole: "admin", onboarded: true }))).toBe(false);
    expect(canAccessArea("admin", ctx({ isPlatformAdmin: true }))).toBe(true);
  });
});

describe("path classification", () => {
  it.each(["/creator", "/creator/x", "/brand", "/admin", "/onboarding", "/dashboard", "/agency/roster"])("%s is protected", (p) =>
    expect(isProtectedPath(p)).toBe(true));
  it.each(["/", "/login", "/signup", "/creators-guide", "/auth/callback"])("%s is public", (p) =>
    expect(isProtectedPath(p)).toBe(false));
  it("guest-only paths", () => {
    expect(isGuestOnlyPath("/login")).toBe(true);
    expect(isGuestOnlyPath("/signup")).toBe(true);
    expect(isGuestOnlyPath("/forgot-password")).toBe(false);
  });
});
