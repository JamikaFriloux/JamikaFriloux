/** Setup checklists computed from real profile data (never demo data). */
export interface ChecklistItem {
  key: string;
  label: string;
  done: boolean;
  /** Items whose module hasn't shipped are shown but cannot be completed yet. */
  availableInPhase?: number;
}

export interface CreatorProfileFacts {
  displayName: string | null;
  handle: string | null;
  niches: string[];
  bio: string | null;
  location: string | null;
}

export interface BrandProfileFacts {
  companyName: string | null;
  website: string | null;
  industry: string | null;
  companySize: string | null;
}

export function creatorChecklist(p: CreatorProfileFacts): ChecklistItem[] {
  return [
    { key: "workspace", label: "Create your creator workspace", done: Boolean(p.displayName && p.handle) },
    { key: "niches", label: "Choose your niches", done: p.niches.length > 0 },
    { key: "bio", label: "Write a short bio", done: Boolean(p.bio?.trim()) },
    { key: "location", label: "Add your location", done: Boolean(p.location?.trim()) },
    { key: "connect", label: "Connect a social account", done: false, availableInPhase: 3 },
    { key: "media-kit", label: "Publish your media kit", done: false, availableInPhase: 3 },
  ];
}

export function brandChecklist(p: BrandProfileFacts): ChecklistItem[] {
  return [
    { key: "workspace", label: "Create your brand workspace", done: Boolean(p.companyName) },
    { key: "website", label: "Add your website", done: Boolean(p.website) },
    { key: "industry", label: "Set your industry and size", done: Boolean(p.industry && p.companySize) },
    { key: "team", label: "Invite your team", done: false, availableInPhase: 2 },
    { key: "campaign", label: "Launch your first campaign", done: false, availableInPhase: 2 },
  ];
}

/** Percentage of completable (already shipped) items that are done. */
export function completion(items: ChecklistItem[]): number {
  const actionable = items.filter((i) => !i.availableInPhase);
  if (actionable.length === 0) return 0;
  return Math.round((actionable.filter((i) => i.done).length / actionable.length) * 100);
}
