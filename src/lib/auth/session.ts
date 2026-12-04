import "server-only";
import { cache } from "react";
import { redirect } from "next/navigation";
import { connection } from "next/server";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import type { AccountRole, WorkspaceKind, MemberRole } from "@/lib/supabase/database.types";
import { canAccessArea, resolveHomePath, type AppArea, type AccessContext } from "./access";

export interface Workspace {
  id: string;
  name: string;
  kind: WorkspaceKind;
  memberRole: MemberRole;
}

export interface SessionContext extends AccessContext {
  userId: string;
  email: string | null;
  displayName: string | null;
  workspace: Workspace | null;
}

/**
 * Loads the signed-in user, profile, admin grant and primary workspace. Cached per request.
 * Every read goes through the user's RLS-bound client.
 */
export const getSessionContext = cache(async (): Promise<SessionContext | null> => {
  // Always render per request: auth state must never be baked into a static page.
  await connection();
  const supabase = await createSupabaseServerClient();
  if (!supabase) return null;

  const { data: userData, error } = await supabase.auth.getUser();
  if (error || !userData.user) return null;
  const user = userData.user;

  const [profileRes, adminRes, memberRes] = await Promise.all([
    supabase
      .from("profiles")
      .select("display_name, account_role, onboarding_completed_at")
      .eq("id", user.id)
      .maybeSingle(),
    supabase.from("platform_admins").select("user_id").eq("user_id", user.id).maybeSingle(),
    supabase
      .from("organization_members")
      .select("role, organization_id, organizations ( id, name, kind )")
      .eq("user_id", user.id)
      .order("created_at", { ascending: true })
      .limit(1)
      .maybeSingle(),
  ]);

  const profile = profileRes.data;
  const member = memberRes.data as
    | { role: MemberRole; organizations: { id: string; name: string; kind: WorkspaceKind } | null }
    | null;

  return {
    userId: user.id,
    email: user.email ?? null,
    displayName: profile?.display_name ?? null,
    accountRole: (profile?.account_role as AccountRole | null) ?? null,
    onboarded: Boolean(profile?.onboarding_completed_at),
    isPlatformAdmin: Boolean(adminRes.data),
    workspace: member?.organizations
      ? { ...member.organizations, memberRole: member.role }
      : null,
  };
});

/** Requires a session; otherwise redirects to sign-in. */
export async function requireUser(nextPath?: string): Promise<SessionContext> {
  const ctx = await getSessionContext();
  if (!ctx) {
    redirect(nextPath ? `/login?next=${encodeURIComponent(nextPath)}` : "/login");
  }
  return ctx;
}

/** Requires a session with access to the given area; otherwise redirects to the user's own home. */
export async function requireRole(area: AppArea): Promise<SessionContext> {
  const ctx = await requireUser(`/${area}`);
  if (!canAccessArea(area, ctx)) redirect(resolveHomePath(ctx));
  return ctx;
}
