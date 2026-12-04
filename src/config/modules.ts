/** Product modules and their delivery phase — shared by the landing page and docs/ROADMAP.md. */
export interface ProductModule {
  key: string;
  title: string;
  description: string;
  audience: "creator" | "brand" | "both";
  phase: number;
}

export const CURRENT_PHASE = 1;

export const PRODUCT_MODULES: ProductModule[] = [
  { key: "dashboards", title: "Creator & brand dashboards", description: "A calm home base that shows what needs you today.", audience: "both", phase: 1 },
  { key: "marketplace", title: "Campaign marketplace", description: "Briefs, applications, contracts and deliverables in one flow.", audience: "both", phase: 2 },
  { key: "messaging", title: "Messaging & notifications", description: "Deal conversations that stay attached to the work.", audience: "both", phase: 2 },
  { key: "connections", title: "Social account connections", description: "Official OAuth connections — never your passwords.", audience: "creator", phase: 3 },
  { key: "analytics", title: "Cross-platform analytics", description: "Every metric labelled with where it came from.", audience: "both", phase: 3 },
  { key: "media-kit", title: "Dynamic media kits", description: "A living media kit that updates itself from verified data.", audience: "creator", phase: 3 },
  { key: "studio", title: "AI content studio", description: "Hooks, captions and scripts drafted with you, never for you.", audience: "creator", phase: 4 },
  { key: "calendar", title: "Content calendar & publishing", description: "Plan, schedule and publish across platforms.", audience: "creator", phase: 4 },
  { key: "revenue", title: "Revenue & payouts", description: "Track every income stream and get paid on approval.", audience: "both", phase: 5 },
  { key: "affiliate", title: "Affiliate product discovery", description: "Find products worth recommending, with your own links.", audience: "creator", phase: 5 },
  { key: "subscriptions", title: "Plans & subscriptions", description: "Simple plans that grow with your business.", audience: "both", phase: 5 },
  { key: "agency", title: "Agency roster tools", description: "Manage creators with permissions they control.", audience: "both", phase: 6 },
];

/** Platforms on the integration roadmap. Shown as plain text — no logos, no implied partnership. */
export const PLANNED_PLATFORMS = [
  "TikTok", "YouTube", "Instagram", "Facebook", "Pinterest", "Threads", "X", "Snapchat",
  "TikTok Shop", "Amazon Associates", "Walmart Affiliate", "Canva", "Runway",
] as const;
