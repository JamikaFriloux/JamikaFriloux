import Link from "next/link";
import {
  ArrowRight, BadgeCheck, CalendarHeart, Handshake, KeyRound, LineChart, LockKeyhole, Sparkles, Wallet,
} from "lucide-react";
import { brand } from "@/config/brand";
import { CURRENT_PHASE, PLANNED_PLATFORMS, PRODUCT_MODULES } from "@/config/modules";
import { SiteHeader } from "@/components/marketing/site-header";
import { SiteFooter } from "@/components/marketing/site-footer";
import { HeroPreview } from "@/components/marketing/hero-preview";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";

export default function LandingPage() {
  return (
    <>
      <SiteHeader />
      <main id="main">
        {/* Hero */}
        <section className="bg-hero">
          <div className="mx-auto grid max-w-6xl items-center gap-14 px-5 pb-20 pt-14 sm:px-8 md:pt-20 lg:grid-cols-[1.1fr_1fr] lg:pb-28">
            <div className="animate-rise space-y-7">
              <Badge variant="lavender" className="px-3 py-1">
                <Sparkles className="size-3.5" aria-hidden /> The creator economy, beautifully organized
              </Badge>
              <h1 className="text-balance text-5xl font-medium leading-[1.02] sm:text-6xl lg:text-7xl">
                The business behind your <em className="font-display italic text-primary">creativity.</em>
              </h1>
              <p className="max-w-xl text-lg leading-relaxed text-muted-foreground">{brand.description}</p>
              <div className="flex flex-col gap-3 sm:flex-row">
                <Button asChild size="lg">
                  <Link href="/signup?role=creator">
                    Start as a creator <ArrowRight aria-hidden />
                  </Link>
                </Button>
                <Button asChild size="lg" variant="outline">
                  <Link href="/signup?role=brand">I represent a brand</Link>
                </Button>
              </div>
              <p className="text-sm text-muted-foreground">Agencies welcome too — choose your account type after sign-up.</p>
            </div>
            <HeroPreview />
          </div>
        </section>

        {/* Audiences */}
        <section className="mx-auto max-w-6xl px-5 py-20 sm:px-8 lg:py-28">
          <div className="grid gap-6 md:grid-cols-2">
            <article id="creators" className="scroll-mt-24 rounded-xl bg-blush-100 p-8 sm:p-10">
              <p className="text-sm font-medium uppercase tracking-[0.18em] text-berry-600">For creators</p>
              <h2 className="mt-4 text-3xl font-medium sm:text-4xl">Run your creative work like the business it is.</h2>
              <ul className="mt-8 space-y-4">
                {[
                  { icon: Handshake, text: "Find paid brand opportunities matched to your niche." },
                  { icon: CalendarHeart, text: "Plan, create and schedule content in one calendar." },
                  { icon: LineChart, text: "See verified performance across every platform." },
                  { icon: Wallet, text: "Track deals, invoices and payouts without spreadsheets." },
                ].map(({ icon: Icon, text }) => (
                  <li key={text} className="flex gap-3">
                    <Icon className="mt-0.5 size-5 shrink-0 text-berry-500" aria-hidden />
                    <span>{text}</span>
                  </li>
                ))}
              </ul>
            </article>
            <article id="brands" className="scroll-mt-24 rounded-xl bg-plum-800 p-8 text-cream-100 sm:p-10">
              <p className="text-sm font-medium uppercase tracking-[0.18em] text-blush-200">For brands</p>
              <h2 className="mt-4 text-3xl font-medium sm:text-4xl">Partner with creators you can actually trust.</h2>
              <ul className="mt-8 space-y-4">
                {[
                  { icon: BadgeCheck, text: "Discover creators with metrics sourced from official APIs." },
                  { icon: Handshake, text: "Brief, shortlist and contract in a single workflow." },
                  { icon: CalendarHeart, text: "Review and approve content before it goes live." },
                  { icon: LineChart, text: "Measure campaign results and spend in one place." },
                ].map(({ icon: Icon, text }) => (
                  <li key={text} className="flex gap-3">
                    <Icon className="mt-0.5 size-5 shrink-0 text-blush-300" aria-hidden />
                    <span className="text-cream-100/90">{text}</span>
                  </li>
                ))}
              </ul>
            </article>
          </div>
        </section>

        {/* Platform modules */}
        <section id="platform" className="scroll-mt-20 border-y border-border bg-cream-50">
          <div className="mx-auto max-w-6xl px-5 py-20 sm:px-8 lg:py-28">
            <div className="max-w-2xl">
              <p className="text-sm font-medium uppercase tracking-[0.18em] text-berry-600">One workspace</p>
              <h2 className="mt-4 text-balance text-4xl font-medium sm:text-5xl">Every part of the business, in one calm place.</h2>
              <p className="mt-5 text-lg text-muted-foreground">
                {brand.name} is being built in the open, module by module. Here is what exists today and what is on the way.
              </p>
            </div>
            <ul className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {PRODUCT_MODULES.map((m) => {
                const live = m.phase <= CURRENT_PHASE;
                return (
                  <li key={m.key} className="group rounded-lg border border-border bg-surface p-6 transition-all duration-300 ease-soft hover:-translate-y-0.5 hover:shadow-lift">
                    <div className="flex items-start justify-between gap-3">
                      <h3 className="text-lg font-medium">{m.title}</h3>
                      <Badge variant={live ? "berry" : "outline"} className="shrink-0">
                        {live ? "Available" : "On the roadmap"}
                      </Badge>
                    </div>
                    <p className="mt-2 text-sm text-muted-foreground">{m.description}</p>
                  </li>
                );
              })}
            </ul>
          </div>
        </section>

        {/* How it works */}
        <section className="mx-auto max-w-6xl px-5 py-20 sm:px-8 lg:py-28">
          <h2 className="max-w-xl text-balance text-4xl font-medium sm:text-5xl">From first sign-up to first deal.</h2>
          <ol className="mt-12 grid gap-8 md:grid-cols-3">
            {[
              { title: "Create your workspace", text: "Tell us whether you create, run a brand or manage talent. We tailor everything to you." },
              { title: "Connect what matters", text: "Link your platforms through official sign-in when integrations launch — never with a password." },
              { title: "Grow the business", text: "Find opportunities, collaborate with clarity and keep every dollar accounted for." },
            ].map((s, i) => (
              <li key={s.title} className="space-y-3">
                <span className="font-display text-5xl italic text-berry-400">0{i + 1}</span>
                <h3 className="text-xl font-medium">{s.title}</h3>
                <p className="text-muted-foreground">{s.text}</p>
              </li>
            ))}
          </ol>
        </section>

        {/* Integrations + trust */}
        <section id="trust" className="scroll-mt-20 bg-lavender-50">
          <div className="mx-auto grid max-w-6xl gap-12 px-5 py-20 sm:px-8 lg:grid-cols-2 lg:py-28">
            <div>
              <p className="text-sm font-medium uppercase tracking-[0.18em] text-berry-600">Integrations</p>
              <h2 className="mt-4 text-balance text-4xl font-medium">Built for the platforms you already use.</h2>
              <p className="mt-4 text-muted-foreground">
                Planned integrations. Each one goes live only after the platform reviews and approves {brand.name}.
              </p>
              <ul className="mt-8 flex flex-wrap gap-2" aria-label="Planned integrations">
                {PLANNED_PLATFORMS.map((p) => (
                  <li key={p} className="rounded-full border border-lavender-200 bg-surface px-4 py-2 text-sm">
                    {p}
                  </li>
                ))}
              </ul>
            </div>
            <div className="rounded-xl bg-surface p-8 shadow-soft sm:p-10">
              <h2 className="text-3xl font-medium">Your accounts. Your data.</h2>
              <ul className="mt-8 space-y-6">
                {[
                  { icon: KeyRound, title: "Never your passwords", text: "Social accounts connect only through each platform's official sign-in. You can disconnect anytime." },
                  { icon: LockKeyhole, title: "Private by design", text: "Every workspace is isolated at the database level. Your data is only visible to your team." },
                  { icon: BadgeCheck, title: "Honest numbers", text: "Every metric shows its source. Anything illustrative is clearly labelled as demo data." },
                ].map(({ icon: Icon, title, text }) => (
                  <li key={title} className="flex gap-4">
                    <span className="grid size-10 shrink-0 place-items-center rounded-full bg-blush-100 text-berry-600">
                      <Icon className="size-5" aria-hidden />
                    </span>
                    <div>
                      <h3 className="font-sans text-base font-medium">{title}</h3>
                      <p className="mt-1 text-sm text-muted-foreground">{text}</p>
                    </div>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </section>

        {/* CTA */}
        <section className="mx-auto max-w-6xl px-5 py-20 sm:px-8">
          <div className="relative overflow-hidden rounded-xl bg-berry-gradient px-8 py-16 text-center text-cream-50 shadow-lift sm:px-16">
            <h2 className="mx-auto max-w-2xl text-balance text-4xl font-medium sm:text-5xl">Build the business your creativity deserves.</h2>
            <p className="mx-auto mt-4 max-w-lg text-cream-100/85">Create your free workspace in under two minutes.</p>
            <Button asChild size="lg" variant="secondary" className="mt-8 bg-cream-50 text-plum-900 hover:bg-blush-100">
              <Link href="/signup">
                Create your workspace <ArrowRight aria-hidden />
              </Link>
            </Button>
          </div>
        </section>
      </main>
      <SiteFooter />
    </>
  );
}
