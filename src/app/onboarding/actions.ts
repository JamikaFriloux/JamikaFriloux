"use server";

import { redirect } from "next/navigation";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { getSessionContext } from "@/lib/auth/session";
import { resolveHomePath } from "@/lib/auth/access";
import { fieldErrorsFrom, type FormState } from "@/lib/validation/form-state";
import { onboardingFormToObject, onboardingSchema, toOnboardingRpcArgs } from "@/lib/validation/onboarding";

export async function completeOnboardingAction(_prev: FormState, formData: FormData): Promise<FormState> {
  // Authority check on the server: never trust the client's view of who the user is.
  const ctx = await getSessionContext();
  if (!ctx) redirect("/login?next=/onboarding");
  if (ctx.onboarded) redirect(resolveHomePath(ctx));

  const parsed = onboardingSchema.safeParse(onboardingFormToObject(formData));
  if (!parsed.success) {
    return { status: "error", message: "Please check the highlighted fields.", fieldErrors: fieldErrorsFrom(parsed.error) };
  }

  const supabase = await createSupabaseServerClient();
  if (!supabase) return { status: "error", message: "Authentication is not configured for this environment." };

  const { error } = await supabase.rpc("complete_onboarding", toOnboardingRpcArgs(parsed.data));
  if (error) {
    if (error.code === "23505" && /handle/i.test(error.message + (error.details ?? ""))) {
      return { status: "error", fieldErrors: { handle: ["That handle is already taken."] } };
    }
    if (error.code === "23505") redirect("/dashboard"); // already onboarded (e.g. double submit)
    return { status: "error", message: "We couldn't finish setting up your workspace. Please try again." };
  }

  redirect(resolveHomePath({ accountRole: parsed.data.role, onboarded: true, isPlatformAdmin: ctx.isPlatformAdmin }));
}
