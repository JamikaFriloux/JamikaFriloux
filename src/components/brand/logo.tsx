import Link from "next/link";
import { brand } from "@/config/brand";
import { cn } from "@/lib/utils";

/** Wordmark built from the configured brand name; the monogram uses its first letter. */
export function Logo({ className, href = "/", compact = false }: { className?: string; href?: string; compact?: boolean }) {
  return (
    <Link href={href} className={cn("group inline-flex items-center gap-2.5 rounded-full", className)} aria-label={`${brand.name} home`}>
      <span
        aria-hidden
        className="grid size-9 place-items-center rounded-full bg-berry-gradient font-display text-lg italic text-cream-50 shadow-soft ring-1 ring-cream-50/40 transition-transform duration-300 ease-soft group-hover:rotate-[-8deg]"
      >
        {brand.name.charAt(0)}
      </span>
      {!compact && <span className="font-display text-xl font-medium tracking-tight">{brand.name}</span>}
    </Link>
  );
}
