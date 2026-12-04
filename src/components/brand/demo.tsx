import { FlaskConical } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { DEMO_LABEL } from "@/lib/demo-data";
import { cn } from "@/lib/utils";

export function DemoBadge({ className }: { className?: string }) {
  return (
    <Badge variant="demo" className={className} title={DEMO_LABEL}>
      <FlaskConical className="size-3" aria-hidden /> Demo data
    </Badge>
  );
}

/** Wraps any preview built from src/lib/demo-data.ts so it can never be mistaken for real numbers. */
export function DemoDataNotice({ children, className }: { children: React.ReactNode; className?: string }) {
  return (
    <section
      aria-label="Demo data preview"
      data-demo="true"
      className={cn("relative rounded-xl border-2 border-dashed border-lavender-300 bg-lavender-50/60 p-5", className)}
    >
      <div className="mb-4 flex flex-wrap items-center gap-2">
        <DemoBadge />
        <p className="text-xs text-muted-foreground">{DEMO_LABEL}</p>
      </div>
      {children}
    </section>
  );
}

export function ComingSoonPill({ phase, className }: { phase?: number; className?: string }) {
  return (
    <Badge variant="outline" className={cn("text-[10px] uppercase tracking-wider", className)}>
      Soon{phase ? ` · P${phase}` : ""}
    </Badge>
  );
}
