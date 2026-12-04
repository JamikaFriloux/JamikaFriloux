/**
 * Central brand configuration. Change the product name, tagline or marketing copy here —
 * components must import from this file instead of hard-coding brand strings.
 */
export const brand = {
  name: "Kavelli",
  tagline: "The business behind your creativity.",
  description:
    "Kavelli helps creators discover opportunities, create content, manage social media, collaborate with brands and monetize their influence — from one beautifully organized workspace.",
  /** Used for metadata; override per deployment with NEXT_PUBLIC_SITE_URL. */
  siteUrl: process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000",
  legalName: "Kavelli",
  /** Placeholder until a support inbox exists. Do not use a personal address. */
  supportEmail: "support@kavelli.example",
} as const;

export type Brand = typeof brand;
