import { DemoDataNotice } from "@/components/brand/demo";
import type { DemoMetric } from "@/lib/demo-data";
import { demoWeeklyReach } from "@/lib/demo-data";

/** Preview of a future analytics view. Only ever fed from src/lib/demo-data.ts and always wrapped in DemoDataNotice. */
export function DemoPreview({ title, metrics, chartLabel }: { title: string; metrics: DemoMetric[]; chartLabel: string }) {
  const max = Math.max(...demoWeeklyReach);
  return (
    <DemoDataNotice>
      <h2 className="font-display text-xl">{title}</h2>
      <dl className="mt-4 grid grid-cols-2 gap-3 lg:grid-cols-4">
        {metrics.map((m) => (
          <div key={m.label} className="rounded-lg bg-surface/80 p-4">
            <dt className="text-xs text-muted-foreground">{m.label}</dt>
            <dd className="mt-1 font-display text-2xl">{m.value}</dd>
            <dd className="text-xs text-muted-foreground">{m.hint}</dd>
          </div>
        ))}
      </dl>
      <figure className="mt-5 rounded-lg bg-surface/80 p-4">
        <figcaption className="text-xs text-muted-foreground">{chartLabel} (demo)</figcaption>
        <div className="mt-3 flex h-24 items-end gap-2" aria-hidden>
          {demoWeeklyReach.map((v, i) => (
            <span key={i} className="flex-1 rounded-t-md bg-gradient-to-t from-lavender-300 to-blush-200" style={{ height: `${(v / max) * 100}%` }} />
          ))}
        </div>
      </figure>
    </DemoDataNotice>
  );
}
