import type { AccountRole } from "@/lib/supabase/database.types";

/** The authenticated areas of the app. "admin" requires a platform_admins grant. */
export type AppArea = AccountRole;

export interface AccessContext {
  accountRole: AccountRole | null;
  onboarded: boolean;
  isPlatformAdmin: boolean;
}

export const AREA_HOME: Record<AppArea, string> = {
  creator: "/creator",
  brand: "/brand",
  agency: "/agency",
  admin: "/admin",
};

/** Where a signed-in user belongs right now. */
export function resolveHomePath(ctx: AccessContext): string {
  if (ctx.isPlatformAdmin) return AREA_HOME.admin;
  if (!ctx.onboarded || !ctx.accountRole || ctx.accountRole === "admin") return "/onboarding";
  return AREA_HOME[ctx.accountRole];
}

/** Server-side authorization rule for each area. */
export function canAccessArea(area: AppArea, ctx: AccessContext): boolean {
  if (area === "admin") return ctx.isPlatformAdmin;
  return ctx.onboarded && ctx.accountRole === area;
}

/** Path prefixes that require a session (optimistic check in the proxy). */
export const PROTECTED_PREFIXES = ["/creator", "/brand", "/agency", "/admin", "/onboarding", "/dashboard"] as const;
/** Auth pages a signed-in user should be bounced away from. */
export const GUEST_ONLY_PATHS = ["/login", "/signup"] as const;

export function isProtectedPath(pathname: string): boolean {
  return PROTECTED_PREFIXES.some((p) => pathname === p || pathname.startsWith(`${p}/`));
}

export function isGuestOnlyPath(pathname: string): boolean {
  return (GUEST_ONLY_PATHS as readonly string[]).includes(pathname);
}
