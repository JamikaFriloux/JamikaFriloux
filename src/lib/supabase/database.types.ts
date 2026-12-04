/**
 * Hand-maintained types for the Phase 1 schema (supabase/migrations).
 * Regenerate with `npx supabase gen types typescript --project-id <id>` once a project is linked,
 * and keep this file in sync with every migration.
 */
export type AccountRole = "creator" | "brand" | "agency" | "admin";
export type WorkspaceKind = "creator" | "brand" | "agency";
export type MemberRole = "owner" | "admin" | "member" | "viewer";

type Table<Row, Update = Partial<Row>> = { Row: Row; Insert: Partial<Row>; Update: Update; Relationships: [] };

export interface Database {
  public: {
    Tables: {
      profiles: Table<{
        id: string;
        display_name: string | null;
        avatar_url: string | null;
        account_role: AccountRole | null;
        onboarding_completed_at: string | null;
        created_at: string;
        updated_at: string;
      }>;
      platform_admins: Table<{ user_id: string; granted_by: string | null; created_at: string }>;
      organizations: Table<{
        id: string;
        kind: WorkspaceKind;
        name: string;
        created_by: string;
        created_at: string;
        updated_at: string;
      }>;
      organization_members: Table<{
        organization_id: string;
        user_id: string;
        role: MemberRole;
        created_at: string;
      }>;
      creator_profiles: Table<{
        organization_id: string;
        handle: string;
        bio: string | null;
        niches: string[];
        location: string | null;
        updated_at: string;
      }>;
      brand_profiles: Table<{
        organization_id: string;
        company_name: string;
        website: string | null;
        industry: string | null;
        company_size: string | null;
        updated_at: string;
      }>;
      agency_profiles: Table<{
        organization_id: string;
        website: string | null;
        roster_size: string | null;
        updated_at: string;
      }>;
      audit_log: Table<{
        id: number;
        actor_id: string | null;
        organization_id: string | null;
        action: string;
        metadata: Record<string, unknown>;
        created_at: string;
      }>;
    };
    Views: Record<string, never>;
    Functions: {
      is_platform_admin: { Args: Record<string, never>; Returns: boolean };
      complete_onboarding: {
        Args: {
          p_role: AccountRole;
          p_display_name: string;
          p_workspace_name: string;
          p_details: Record<string, unknown>;
        };
        Returns: string;
      };
    };
    Enums: { account_role: AccountRole; workspace_kind: WorkspaceKind; member_role: MemberRole };
    CompositeTypes: Record<string, never>;
  };
}
