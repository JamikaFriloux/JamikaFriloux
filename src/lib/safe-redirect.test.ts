import { safeRedirectPath } from "./safe-redirect";

describe("safeRedirectPath", () => {
  it.each([
    ["/creator", "/creator"],
    ["/onboarding?role=brand", "/onboarding?role=brand"],
    ["/a/b#c", "/a/b#c"],
  ])("allows same-origin path %s", (input, expected) => {
    expect(safeRedirectPath(input)).toBe(expected);
  });

  it.each([
    "https://evil.com", "//evil.com", "/\\evil.com", "\\\\evil.com", "javascript:alert(1)",
    "evil.com", "", "/\u0000x", "/%0d%0aSet-Cookie:x", undefined, null, 42,
  ])("rejects %j", (input) => {
    const out = safeRedirectPath(input as unknown);
    expect(out.startsWith("/")).toBe(true);
    expect(out.startsWith("//")).toBe(false);
    if (typeof input === "string" && input.includes("%0d")) expect(out).not.toMatch(/[\r\n]/);
    else expect(out).toBe("/dashboard");
  });

  it("uses the provided fallback", () => {
    expect(safeRedirectPath("https://x.y", "/login")).toBe("/login");
  });
});
