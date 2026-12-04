import type { Metadata } from "next";
import { Flag, Plug, ScrollText, Users } from "lucide-react";
import { requireRole } from "@/lib/auth/session";
import { Welcome } from "@/components/dashboard/welcome";
import { ModuleEmptyState } from "@/components/dashboard/module-empty-state";

export const metadata: Metadata = { title: "Administration" };

export default async function AdminHome() {
  const ctx = await requireRole("admin");
  return (
    <div className="space-y-10">
      <Welcome eyebrow="Platform administration" name={ctx.displayName}>
        Admin access is granted only through the platform_admins table using the service role — never from inside the app.
      </Welcome>
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <ModuleEmptyState icon={Users} phase={2} title="Users & workspaces" description="Search, verify and suspend accounts." />
        <ModuleEmptyState icon={Flag} phase={2} title="Moderation" description="Review reported campaigns, messages and profiles." />
        <ModuleEmptyState icon={ScrollText} phase={2} title="Audit log" description="Browse security-relevant events across workspaces." />
        <ModuleEmptyState icon={Plug} phase={3} title="Integration health" description="Token status and sync failures per platform." />
      </div>
    </div>
  );
}
