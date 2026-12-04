import type { LucideIcon } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { ComingSoonPill } from "@/components/brand/demo";

/** Honest empty state for a module that isn't built yet: no fake rows, no dead buttons. */
export function ModuleEmptyState({ icon: Icon, title, description, phase }: { icon: LucideIcon; title: string; description: string; phase: number }) {
  return (
    <Card className="flex flex-col">
      <CardContent className="flex flex-1 flex-col gap-3 pt-6">
        <div className="flex items-start justify-between gap-3">
          <span className="grid size-11 place-items-center rounded-full bg-accent text-berry-600">
            <Icon className="size-5" aria-hidden />
          </span>
          <ComingSoonPill phase={phase} />
        </div>
        <h3 className="font-display text-lg font-medium">{title}</h3>
        <p className="text-sm text-muted-foreground">{description}</p>
      </CardContent>
    </Card>
  );
}
