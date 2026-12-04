import type { AppArea } from "@/lib/auth/access";

/** Icon keys are mapped to lucide icons in components/layout/nav-icons.tsx (keeps this file serializable). */
export type NavIcon =
  | "home" | "sparkles" | "calendar" | "chart" | "id-card" | "shopping-bag" | "wallet" | "messages"
  | "link" | "settings" | "megaphone" | "search" | "check-circle" | "users" | "file-text"
  | "shield" | "activity" | "flag" | "scroll" | "plug";

export interface NavItem {
  label: string;
  href: string;
  icon: NavIcon;
  /** "available" items are real routes. "coming_soon" items render disabled — never as dead links. */
  status: "available" | "coming_soon";
  /** Roadmap phase in which the module ships (see docs/ROADMAP.md). */
  phase: number;
}

export interface NavSection {
  title: string;
  items: NavItem[];
}

const soon = (label: string, href: string, icon: NavIcon, phase: number): NavItem => ({
  label, href, icon, phase, status: "coming_soon",
});

export const NAVIGATION: Record<AppArea, NavSection[]> = {
  creator: [
    { title: "Workspace", items: [{ label: "Home", href: "/creator", icon: "home", status: "available", phase: 1 }] },
    {
      title: "Grow",
      items: [
        soon("Opportunities", "/creator/opportunities", "megaphone", 2),
        soon("Affiliate products", "/creator/affiliate", "shopping-bag", 5),
        soon("Media kit", "/creator/media-kit", "id-card", 3),
      ],
    },
    {
      title: "Create",
      items: [
        soon("Content studio", "/creator/studio", "sparkles", 4),
        soon("Calendar", "/creator/calendar", "calendar", 4),
        soon("Analytics", "/creator/analytics", "chart", 3),
      ],
    },
    {
      title: "Business",
      items: [
        soon("Earnings", "/creator/earnings", "wallet", 5),
        soon("Messages", "/creator/messages", "messages", 2),
        soon("Connected accounts", "/creator/connections", "link", 3),
        soon("Settings", "/creator/settings", "settings", 2),
      ],
    },
  ],
  brand: [
    { title: "Workspace", items: [{ label: "Home", href: "/brand", icon: "home", status: "available", phase: 1 }] },
    {
      title: "Campaigns",
      items: [
        soon("Campaigns", "/brand/campaigns", "megaphone", 2),
        soon("Discover creators", "/brand/discover", "search", 2),
        soon("Content approvals", "/brand/approvals", "check-circle", 2),
      ],
    },
    {
      title: "Business",
      items: [
        soon("Analytics", "/brand/analytics", "chart", 3),
        soon("Payments", "/brand/payments", "wallet", 5),
        soon("Messages", "/brand/messages", "messages", 2),
        soon("Settings", "/brand/settings", "settings", 2),
      ],
    },
  ],
  agency: [
    { title: "Workspace", items: [{ label: "Home", href: "/agency", icon: "home", status: "available", phase: 1 }] },
    {
      title: "Roster",
      items: [
        soon("Creators", "/agency/roster", "users", 6),
        soon("Campaigns", "/agency/campaigns", "megaphone", 2),
        soon("Reports", "/agency/reports", "file-text", 6),
      ],
    },
    {
      title: "Business",
      items: [
        soon("Messages", "/agency/messages", "messages", 2),
        soon("Settings", "/agency/settings", "settings", 2),
      ],
    },
  ],
  admin: [
    { title: "Platform", items: [{ label: "Overview", href: "/admin", icon: "shield", status: "available", phase: 1 }] },
    {
      title: "Operations",
      items: [
        soon("Users & workspaces", "/admin/accounts", "users", 2),
        soon("Moderation", "/admin/moderation", "flag", 2),
        soon("Integration health", "/admin/integrations", "plug", 3),
        soon("Audit log", "/admin/audit", "scroll", 2),
        soon("System activity", "/admin/activity", "activity", 6),
      ],
    },
  ],
};

export function navigationFor(area: AppArea): NavSection[] {
  return NAVIGATION[area];
}

export const AREA_LABEL: Record<AppArea, string> = {
  creator: "Creator",
  brand: "Brand",
  agency: "Agency",
  admin: "Administrator",
};
