/**
 * The ONLY source of sample numbers in the app. Everything here is fictional and must be rendered
 * with a visible "Demo data" label (<DemoDataNotice> / <DemoBadge>). Real metrics arrive in Phase 3
 * from official platform APIs.
 */
export const DEMO_LABEL = "Demo data — illustrative only, not from your accounts.";

export interface DemoMetric {
  label: string;
  value: string;
  hint: string;
}

export const creatorPreviewMetrics: DemoMetric[] = [
  { label: "Total audience", value: "48.2k", hint: "Across connected platforms" },
  { label: "Avg. engagement", value: "5.8%", hint: "Last 30 days" },
  { label: "Open opportunities", value: "12", hint: "Matched to your niches" },
  { label: "Pending earnings", value: "$1,450", hint: "Awaiting payout" },
];

export const brandPreviewMetrics: DemoMetric[] = [
  { label: "Active campaigns", value: "3", hint: "In progress" },
  { label: "Applicants", value: "64", hint: "Across open briefs" },
  { label: "Content to review", value: "7", hint: "Awaiting approval" },
  { label: "Budget used", value: "42%", hint: "Of this quarter" },
];

/** Sparkline-style weekly series for the preview chart (fictional). */
export const demoWeeklyReach = [32, 41, 38, 52, 49, 61, 58, 70];
