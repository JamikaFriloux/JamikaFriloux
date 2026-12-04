import { brand } from "@/config/brand";
import { Logo } from "@/components/brand/logo";

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="grid min-h-dvh lg:grid-cols-[1fr_1.1fr]">
      <aside className="relative hidden overflow-hidden bg-berry-gradient p-12 text-cream-50 lg:flex lg:flex-col lg:justify-between">
        <Logo className="text-cream-50" />
        <div className="relative z-10 max-w-md space-y-5">
          <p className="font-display text-5xl italic leading-[1.05]">{brand.tagline}</p>
          <p className="text-cream-100/80">One workspace for opportunities, content, collaboration and income.</p>
        </div>
        <p className="relative z-10 text-sm text-cream-100/70">Built for creators, brands and the agencies between them.</p>
        <div aria-hidden className="absolute -right-24 top-1/3 size-96 rounded-full bg-blush-300/25 blur-3xl" />
        <div aria-hidden className="absolute -bottom-24 left-10 size-80 rounded-full bg-lavender-300/25 blur-3xl" />
      </aside>
      <main id="main" className="flex flex-col bg-hero px-5 py-8 sm:px-10">
        <div className="lg:hidden"><Logo /></div>
        <div className="mx-auto flex w-full max-w-md flex-1 flex-col justify-center py-10">{children}</div>
      </main>
    </div>
  );
}
