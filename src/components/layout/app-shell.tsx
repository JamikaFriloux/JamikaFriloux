import { LogOut } from "lucide-react";
import type { AppArea } from "@/lib/auth/access";
import { AREA_HOME } from "@/lib/auth/access";
import type { SessionContext } from "@/lib/auth/session";
import { AREA_LABEL, navigationFor } from "@/lib/navigation";
import { initials } from "@/lib/utils";
import { Logo } from "@/components/brand/logo";
import { Badge } from "@/components/ui/badge";
import { SideNav } from "./side-nav";
import { MobileNav } from "./mobile-nav";

export function AppShell({ area, ctx, children }: { area: AppArea; ctx: SessionContext; children: React.ReactNode }) {
  const sections = navigationFor(area);
  const home = AREA_HOME[area];
  const workspaceName = area === "admin" ? "Platform administration" : (ctx.workspace?.name ?? "Your workspace");
  return (
    <div className="min-h-dvh lg:grid lg:grid-cols-[17rem_1fr]">
      <aside className="sticky top-0 hidden h-dvh flex-col overflow-y-auto border-r border-border bg-cream-50 px-4 py-6 lg:flex">
        <Logo href={home} className="mb-8 px-2" />
        <SideNav sections={sections} />
        <p className="mt-auto px-3 pt-8 text-xs text-muted-foreground">Phase 1 preview · modules marked “Soon” are on the roadmap.</p>
      </aside>
      <div className="flex min-w-0 flex-col">
        <header className="sticky top-0 z-20 flex h-16 items-center gap-3 border-b border-border bg-background/85 px-4 backdrop-blur-md sm:px-6">
          <MobileNav sections={sections} homeHref={home} />
          <div className="min-w-0 flex-1">
            <p className="truncate font-display text-lg leading-tight">{workspaceName}</p>
          </div>
          <Badge variant="lavender" className="hidden sm:inline-flex">{AREA_LABEL[area]}</Badge>
          <div className="flex items-center gap-2">
            <span
              className="grid size-9 place-items-center rounded-full bg-blush-200 text-xs font-semibold text-plum-800"
              title={ctx.email ?? undefined}
              aria-label={`Signed in as ${ctx.displayName ?? ctx.email ?? "you"}`}
            >
              {initials(ctx.displayName ?? ctx.email)}
            </span>
            <form action="/auth/signout" method="post">
              <button type="submit" className="grid size-9 place-items-center rounded-full text-muted-foreground hover:bg-accent hover:text-foreground" aria-label="Sign out" title="Sign out">
                <LogOut className="size-4" aria-hidden />
              </button>
            </form>
          </div>
        </header>
        <main id="main" className="mx-auto w-full max-w-6xl flex-1 px-4 py-8 sm:px-6 lg:px-10 lg:py-10">{children}</main>
      </div>
    </div>
  );
}
