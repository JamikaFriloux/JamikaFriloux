import { CalendarDays, Megaphone, Sparkles } from "lucide-react";

/**
 * Decorative product composition for the hero. Contains no metrics — only interface shapes and
 * example labels — and is marked as an illustrative preview for assistive tech and sighted users.
 */
export function HeroPreview() {
  return (
    <figure className="relative mx-auto w-full max-w-md lg:max-w-none" aria-label="Illustrative product preview">
      <div className="absolute -inset-6 -z-10 rounded-[3rem] bg-gradient-to-br from-blush-200/60 via-lavender-100/60 to-transparent blur-2xl" aria-hidden />
      <div className="rotate-[-1.5deg] rounded-xl border border-border bg-surface p-5 shadow-lift transition-transform duration-500 ease-soft hover:rotate-0">
        <div className="flex items-center justify-between">
          <p className="font-display text-lg">This week</p>
          <span className="rounded-full bg-accent px-3 py-1 text-xs text-accent-foreground">Creator workspace</span>
        </div>
        <ul className="mt-5 space-y-3">
          {[
            { icon: Megaphone, title: "New brief: spring skincare launch", meta: "Opportunity · matches Beauty" },
            { icon: CalendarDays, title: "Reel draft due Thursday", meta: "Calendar · campaign deliverable" },
            { icon: Sparkles, title: "Three hook ideas ready", meta: "Content studio · AI-assisted draft" },
          ].map(({ icon: Icon, title, meta }) => (
            <li key={title} className="flex items-center gap-3 rounded-lg bg-cream-100 p-3">
              <span className="grid size-9 shrink-0 place-items-center rounded-full bg-surface text-berry-500 shadow-soft">
                <Icon className="size-4" aria-hidden />
              </span>
              <div className="min-w-0">
                <p className="truncate text-sm font-medium">{title}</p>
                <p className="truncate text-xs text-muted-foreground">{meta}</p>
              </div>
            </li>
          ))}
        </ul>
      </div>
      <div className="absolute -bottom-20 -right-2 w-56 sm:-bottom-8 rotate-[3deg] rounded-xl bg-plum-800 p-4 text-cream-100 shadow-lift sm:-right-6">
        <p className="text-xs uppercase tracking-[0.16em] text-blush-200">Media kit</p>
        <p className="mt-2 font-display text-lg italic">Always up to date.</p>
        <div className="mt-3 flex gap-1.5" aria-hidden>
          {[40, 65, 50, 80, 70].map((h, i) => (
            <span key={i} className="w-full rounded-full bg-blush-300/80" style={{ height: `${h / 3}px` }} />
          ))}
        </div>
      </div>
      <figcaption className="sr-only">Illustrative preview of the creator workspace. Not real data.</figcaption>
    </figure>
  );
}
