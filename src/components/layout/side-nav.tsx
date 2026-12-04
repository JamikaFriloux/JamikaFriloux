"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import type { NavSection } from "@/lib/navigation";
import { ComingSoonPill } from "@/components/brand/demo";
import { cn } from "@/lib/utils";
import { NAV_ICONS } from "./nav-icons";

export function SideNav({ sections, onNavigate }: { sections: NavSection[]; onNavigate?: () => void }) {
  const pathname = usePathname();
  return (
    <nav aria-label="Workspace" className="space-y-7">
      {sections.map((section) => (
        <div key={section.title}>
          <p className="mb-2 px-3 text-[11px] font-medium uppercase tracking-[0.16em] text-muted-foreground">{section.title}</p>
          <ul className="space-y-0.5">
            {section.items.map((item) => {
              const Icon = NAV_ICONS[item.icon];
              if (item.status === "coming_soon") {
                return (
                  <li key={item.href}>
                    <span
                      aria-disabled="true"
                      title={`Arrives in phase ${item.phase}`}
                      className="flex cursor-not-allowed items-center gap-3 rounded-full px-3 py-2 text-sm text-muted-foreground/70"
                    >
                      <Icon className="size-4 shrink-0" aria-hidden />
                      <span className="flex-1 truncate">{item.label}</span>
                      <ComingSoonPill phase={item.phase} />
                    </span>
                  </li>
                );
              }
              const active = pathname === item.href;
              return (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    onClick={onNavigate}
                    aria-current={active ? "page" : undefined}
                    className={cn(
                      "flex items-center gap-3 rounded-full px-3 py-2 text-sm transition-colors duration-150",
                      active ? "bg-primary text-primary-foreground shadow-soft" : "text-foreground hover:bg-accent",
                    )}
                  >
                    <Icon className="size-4 shrink-0" aria-hidden />
                    <span className="truncate">{item.label}</span>
                  </Link>
                </li>
              );
            })}
          </ul>
        </div>
      ))}
    </nav>
  );
}
