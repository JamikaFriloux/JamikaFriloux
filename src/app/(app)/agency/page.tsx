import type { Metadata } from "next";
import { FileText, Megaphone, Users } from "lucide-react";
import { requireRole } from "@/lib/auth/session";
import { Welcome } from "@/components/dashboard/welcome";
import { ModuleEmptyState } from "@/components/dashboard/module-empty-state";

export const metadata: Metadata = { title: "Agency home" };

export default async function AgencyHome() {
  const ctx = await requireRole("agency");
  return (
    <div className="space-y-10">
      <Welcome eyebrow="Agency workspace" name={ctx.displayName}>
        Your agency workspace is ready. Roster management arrives in a later phase, with permissions that each creator controls.
      </Welcome>
      <div className="grid gap-4 sm:grid-cols-3">
        <ModuleEmptyState icon={Users} phase={6} title="Creator roster" description="Invite creators to grant your agency scoped access to their workspace." />
        <ModuleEmptyState icon={Megaphone} phase={2} title="Campaigns" description="Pitch your roster to brand campaigns from one place." />
        <ModuleEmptyState icon={FileText} phase={6} title="Client reports" description="Share verified performance reports with brands." />
      </div>
    </div>
  );
}
