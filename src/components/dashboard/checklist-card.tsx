import { Check, Circle, Clock } from "lucide-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { completion, type ChecklistItem } from "@/lib/dashboard/checklist";
import { cn } from "@/lib/utils";

export function ChecklistCard({ title, items }: { title: string; items: ChecklistItem[] }) {
  const pct = completion(items);
  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between gap-4">
          <CardTitle>{title}</CardTitle>
          <span className="font-display text-2xl italic text-primary">{pct}%</span>
        </div>
        <CardDescription>Based on your workspace details.</CardDescription>
        <div className="mt-2 h-2 overflow-hidden rounded-full bg-muted" role="progressbar" aria-valuenow={pct} aria-valuemin={0} aria-valuemax={100} aria-label="Setup progress">
          <div className="h-full rounded-full bg-berry-gradient transition-[width] duration-700 ease-soft" style={{ width: `${pct}%` }} />
        </div>
      </CardHeader>
      <CardContent>
        <ul className="space-y-1">
          {items.map((item) => (
            <li key={item.key} className="flex items-center gap-3 rounded-md px-2 py-2 text-sm">
              {item.done ? (
                <span className="grid size-6 place-items-center rounded-full bg-primary text-primary-foreground"><Check className="size-3.5" aria-hidden /></span>
              ) : item.availableInPhase ? (
                <span className="grid size-6 place-items-center rounded-full bg-muted text-muted-foreground"><Clock className="size-3.5" aria-hidden /></span>
              ) : (
                <Circle className="size-6 text-border" aria-hidden />
              )}
              <span className={cn("flex-1", item.done && "text-muted-foreground line-through decoration-blush-300", item.availableInPhase && "text-muted-foreground")}>
                {item.label}
              </span>
              <span className="sr-only">{item.done ? "Done" : item.availableInPhase ? "Not yet available" : "To do"}</span>
              {item.availableInPhase && <span className="text-xs text-muted-foreground">Coming in phase {item.availableInPhase}</span>}
            </li>
          ))}
        </ul>
      </CardContent>
    </Card>
  );
}
