/**
 * Returns a same-origin relative path, or the fallback. Prevents open redirects through
 * `?next=` parameters (e.g. "//evil.com", "https://evil.com", "/\\evil.com").
 */
export function safeRedirectPath(next: unknown, fallback = "/dashboard"): string {
  if (typeof next !== "string" || next.length === 0 || next.length > 512) return fallback;
  if (!next.startsWith("/")) return fallback;
  if (next.startsWith("//") || next.startsWith("/\\")) return fallback;
  if (/[\u0000-\u001f\u007f]/.test(next)) return fallback;
  try {
    const url = new URL(next, "http://kavelli.internal");
    if (url.origin !== "http://kavelli.internal") return fallback;
    return url.pathname + url.search + url.hash;
  } catch {
    return fallback;
  }
}
