import { z } from "zod";

export const SELECTABLE_ROLES = ["creator", "brand", "agency"] as const;
export type SelectableRole = (typeof SELECTABLE_ROLES)[number];

export const NICHES = [
  "Beauty", "Fashion", "Lifestyle", "Fitness", "Wellness", "Food", "Travel", "Parenting",
  "Home & decor", "Tech", "Gaming", "Finance", "Education", "Music", "Comedy", "Art & design",
] as const;

export const INDUSTRIES = [
  "Beauty & personal care", "Fashion & apparel", "Health & wellness", "Food & beverage", "Home & living",
  "Technology", "Travel & hospitality", "Finance", "Entertainment & media", "Retail & e-commerce", "Other",
] as const;

export const COMPANY_SIZES = ["1-10", "11-50", "51-200", "201-1000", "1000+"] as const;
export const ROSTER_SIZES = ["1-5", "6-20", "21-50", "51+"] as const;

const optionalText = (max: number) =>
  z.string().trim().max(max).optional().transform((v) => (v ? v : undefined));

const optionalUrl = z
  .string()
  .trim()
  .max(200)
  .optional()
  .transform((v) => (v ? (/^https?:\/\//i.test(v) ? v : `https://${v}`) : undefined))
  .pipe(z.url({ protocol: /^https?$/, error: "Enter a valid website, e.g. https://yourbrand.com" }).optional());

const base = {
  displayName: z.string().trim().min(1, { error: "Tell us your name." }).max(80),
};

export const creatorOnboardingSchema = z.object({
  role: z.literal("creator"),
  ...base,
  workspaceName: z.string().trim().min(1, { error: "Name your creator workspace." }).max(120),
  handle: z
    .string()
    .trim()
    .toLowerCase()
    .transform((v) => v.replace(/^@/, ""))
    .pipe(
      z.string().regex(/^[a-z0-9_.]{3,30}$/, {
        error: "3–30 characters: lowercase letters, numbers, dots or underscores.",
      }),
    ),
  niches: z
    .array(z.enum(NICHES))
    .min(1, { error: "Pick at least one niche." })
    .max(5, { error: "Pick up to five niches." }),
  location: optionalText(80),
  bio: optionalText(500),
});

export const brandOnboardingSchema = z.object({
  role: z.literal("brand"),
  ...base,
  workspaceName: z.string().trim().min(1, { error: "Enter your company name." }).max(120),
  website: optionalUrl,
  industry: z.enum(INDUSTRIES, { error: "Choose an industry." }),
  companySize: z.enum(COMPANY_SIZES, { error: "Choose a company size." }),
});

export const agencyOnboardingSchema = z.object({
  role: z.literal("agency"),
  ...base,
  workspaceName: z.string().trim().min(1, { error: "Enter your agency name." }).max(120),
  website: optionalUrl,
  rosterSize: z.enum(ROSTER_SIZES, { error: "Choose a roster size." }),
});

export const onboardingSchema = z.discriminatedUnion("role", [
  creatorOnboardingSchema,
  brandOnboardingSchema,
  agencyOnboardingSchema,
]);

export type OnboardingInput = z.infer<typeof onboardingSchema>;

/** Builds the raw object from FormData (multi-value fields become arrays). */
export function onboardingFormToObject(form: FormData): Record<string, unknown> {
  const obj: Record<string, unknown> = {};
  for (const key of ["role", "displayName", "workspaceName", "handle", "location", "bio", "website", "industry", "companySize", "rosterSize"]) {
    const v = form.get(key);
    if (typeof v === "string") obj[key] = v;
  }
  obj.niches = form.getAll("niches").filter((v): v is string => typeof v === "string");
  return obj;
}

/** Maps validated input to the complete_onboarding RPC arguments. */
export function toOnboardingRpcArgs(input: OnboardingInput) {
  const details: Record<string, unknown> =
    input.role === "creator"
      ? { handle: input.handle, niches: input.niches, location: input.location ?? null, bio: input.bio ?? null }
      : input.role === "brand"
        ? { website: input.website ?? null, industry: input.industry, company_size: input.companySize }
        : { website: input.website ?? null, roster_size: input.rosterSize };
  return {
    p_role: input.role,
    p_display_name: input.displayName,
    p_workspace_name: input.workspaceName,
    p_details: details,
  };
}
