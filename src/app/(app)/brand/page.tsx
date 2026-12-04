import type { Metadata } from "next";
import { CircleCheck, Megaphone, Search, Wallet } from "lucide-react";
import { requireRole } from "@/lib/auth/session";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { brandChecklist } from "@/lib/dashboard/checklist";
import { brandPreviewMetrics } from "@/lib/demo-data";
import { Welcome } from "@/components/dashboard/welcome";
import { ChecklistCard } from "@/components/dashboard/checklist-card";
import { ModuleEmptyState } from "@/components/dashboard/module-empty-state";
import { DemoPreview } from "@/components/dashboard/demo-preview";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export const metadata: Metadata = { title: "Brand home" };

export default async function BrandHome() {
  const ctx = await requireRole("brand");
  const supabase = await createSupabaseServerClient();
  const { data: profile } = ctx.workspace && supabase
    ? await supabase
        .from("brand_profiles")
        .select("company_name, website, industry, company_size")
        .eq("organization_id", ctx.workspace.id)
        .maybeSingle()
    : { data: null };

  const checklist = brandChecklist({
    companyName: profile?.company_name ?? null,
    website: profile?.website ?? null,
    industry: profile?.industry ?? null,
    companySize: profile?.company_size ?? null,
  });

  const facts: [string, string | null | undefined][] = [
    ["Company", profile?.company_name],
    ["Website", profile?.website],
    ["Industry", profile?.industry],
    ["Team size", profile?.company_size ? `${profile.company_size} people` : null],
  ];

  return (
    <div className="space-y-10">
      <Welcome eyebrow="Brand workspace" name={ctx.displayName}>
        Your campaigns, creator partnerships and results will live here. Start by completing your brand profile.
      </Welcome>

      <div className="grid gap-6 lg:grid-cols-[1.3fr_1fr]">
        <ChecklistCard title="Get campaign-ready" items={checklist} />
        <Card>
          <CardHeader>
            <CardTitle>Brand profile</CardTitle>
          </CardHeader>
          <CardContent>
            <dl className="space-y-4 text-sm">
              {facts.map(([k, v]) => (
                <div key={k}>
                  <dt className="text-muted-foreground">{k}</dt>
                  <dd className="break-words font-medium">{v || "—"}</dd>
                </div>
              ))}
            </dl>
          </CardContent>
        </Card>
      </div>

      <section aria-labelledby="next-heading" className="space-y-4">
        <h2 id="next-heading" className="text-2xl font-medium">Coming to your workspace</h2>
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <ModuleEmptyState icon={Megaphone} phase={2} title="Campaigns" description="Write a brief, set deliverables and budget, and invite applications." />
          <ModuleEmptyState icon={Search} phase={2} title="Discover creators" description="Search creators by niche, audience and verified performance." />
          <ModuleEmptyState icon={CircleCheck} phase={2} title="Content approvals" description="Review drafts and request changes before anything goes live." />
          <ModuleEmptyState icon={Wallet} phase={5} title="Payments" description="Fund campaigns and release payment when work is approved." />
        </div>
      </section>

      <DemoPreview title="A glimpse of your future campaign view" metrics={brandPreviewMetrics} chartLabel="Weekly campaign reach" />
    </div>
  );
}
