import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { brand } from "@/config/brand";
import { Logo } from "@/components/brand/logo";
import { requireUser } from "@/lib/auth/session";
import { resolveHomePath } from "@/lib/auth/access";
import { SELECTABLE_ROLES, type SelectableRole } from "@/lib/validation/onboarding";
import { OnboardingForm } from "./onboarding-form";

export const metadata: Metadata = { title: "Set up your workspace" };

export default async function OnboardingPage({ searchParams }: { searchParams: Promise<{ role?: string }> }) {
  const ctx = await requireUser("/onboarding");
  if (ctx.onboarded || ctx.isPlatformAdmin) redirect(resolveHomePath(ctx));
  const { role } = await searchParams;
  const initialRole = (SELECTABLE_ROLES as readonly string[]).includes(role ?? "") ? (role as SelectableRole) : undefined;

  return (
    <div className="min-h-dvh bg-hero">
      <header className="mx-auto flex max-w-3xl items-center justify-between px-5 py-6 sm:px-8">
        <Logo />
        <form action="/auth/signout" method="post">
          <button className="text-sm text-muted-foreground hover:text-foreground">Sign out</button>
        </form>
      </header>
      <main id="main" className="mx-auto max-w-3xl px-5 pb-20 pt-6 sm:px-8">
        <p className="text-sm font-medium uppercase tracking-[0.18em] text-berry-600">Welcome to {brand.name}</p>
        <h1 className="mt-3 text-4xl font-medium sm:text-5xl">Let&apos;s shape your workspace.</h1>
        <p className="mt-3 max-w-xl text-muted-foreground">
          A few details so everything you see is tailored to how you work. You can change these later.
        </p>
        <OnboardingForm initialRole={initialRole} email={ctx.email} />
      </main>
    </div>
  );
}
