import type { Metadata } from "next";
import { CalendarDays, IdCard, Link2, Megaphone, Wallet } from "lucide-react";
import { requireRole } from "@/lib/auth/session";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { creatorChecklist } from "@/lib/dashboard/checklist";
import { creatorPreviewMetrics } from "@/lib/demo-data";
import { Welcome } from "@/components/dashboard/welcome";
import { ChecklistCard } from "@/components/dashboard/checklist-card";
import { ModuleEmptyState } from "@/components/dashboard/module-empty-state";
import { DemoPreview } from "@/components/dashboard/demo-preview";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

export const metadata: Metadata = { title: "Creator home" };

export default async function CreatorHome() {
  const ctx = await requireRole("creator");
  const supabase = await createSupabaseServerClient();
  const { data: profile } = ctx.workspace && supabase
    ? await supabase
        .from("creator_profiles")
        .select("handle, niches, bio, location")
        .eq("organization_id", ctx.workspace.id)
        .maybeSingle()
    : { data: null };

  const checklist = creatorChecklist({
    displayName: ctx.displayName,
    handle: profile?.handle ?? null,
    niches: profile?.niches ?? [],
    bio: profile?.bio ?? null,
    location: profile?.location ?? null,
  });

  return (
    <div className="space-y-10">
      <Welcome eyebrow="Creator workspace" name={ctx.displayName}>
        This is your home base. As new modules launch, your opportunities, content and earnings will come together here.
      </Welcome>

      <div className="grid gap-6 lg:grid-cols-[1.3fr_1fr]">
        <ChecklistCard title="Set up your workspace" items={checklist} />
        <Card>
          <CardHeader>
            <CardTitle>Your profile</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4 text-sm">
            <div>
              <p className="text-muted-foreground">Handle</p>
              <p className="font-medium">{profile?.handle ? `@${profile.handle}` : "—"}</p>
            </div>
            <div>
              <p className="text-muted-foreground">Niches</p>
              <div className="mt-1 flex flex-wrap gap-1.5">
                {profile?.niches?.length ? profile.niches.map((n) => <Badge key={n}>{n}</Badge>) : <span>—</span>}
              </div>
            </div>
            {profile?.location && (
              <div>
                <p className="text-muted-foreground">Location</p>
                <p className="font-medium">{profile.location}</p>
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      <section aria-labelledby="next-heading" className="space-y-4">
        <h2 id="next-heading" className="text-2xl font-medium">Coming to your workspace</h2>
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <ModuleEmptyState icon={Megaphone} phase={2} title="Brand opportunities" description="Campaign briefs matched to your niches will appear here." />
          <ModuleEmptyState icon={Link2} phase={3} title="Connected accounts" description="Link platforms through official sign-in. We never ask for your passwords." />
          <ModuleEmptyState icon={IdCard} phase={3} title="Media kit" description="A living media kit built from verified platform data." />
          <ModuleEmptyState icon={CalendarDays} phase={4} title="Content calendar" description="Plan and schedule posts across every platform." />
        </div>
      </section>

      <DemoPreview title="A glimpse of your future analytics" metrics={creatorPreviewMetrics} chartLabel="Weekly reach" />

      <p className="flex items-center gap-2 text-xs text-muted-foreground">
        <Wallet className="size-3.5" aria-hidden /> Earnings and payouts arrive in phase 5. No payment data is collected today.
      </p>
    </div>
  );
}
