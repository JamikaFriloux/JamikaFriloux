"use server";

import { redirect } from "next/navigation";
import { brand } from "@/config/brand";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { safeRedirectPath } from "@/lib/safe-redirect";
import { fieldErrorsFrom, type FormState } from "@/lib/validation/form-state";
import {
  forgotPasswordSchema, resetPasswordSchema, signInSchema, signUpSchema,
} from "@/lib/validation/auth";

function emailOf(formData: FormData): Record<string, string> {
  const email = formData.get("email");
  return typeof email === "string" ? { email: email.slice(0, 254) } : {};
}

const NOT_CONFIGURED: FormState = {
  status: "error",
  message: "Authentication is not configured for this environment yet. Add Supabase keys to .env.local.",
};

function callbackUrl(next: string) {
  return `${brand.siteUrl}/auth/callback?next=${encodeURIComponent(next)}`;
}

export async function signInAction(_prev: FormState, formData: FormData): Promise<FormState> {
  const parsed = signInSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) return { status: "error", fieldErrors: fieldErrorsFrom(parsed.error), values: emailOf(formData) };

  const supabase = await createSupabaseServerClient();
  if (!supabase) return NOT_CONFIGURED;

  const { error } = await supabase.auth.signInWithPassword(parsed.data);
  if (error) {
    if (error.code === "email_not_confirmed") {
      return { status: "error", message: "Please confirm your email first — check your inbox for the link.", values: emailOf(formData) };
    }
    // Generic message: never reveal whether the email exists.
    return { status: "error", message: "That email and password combination didn't work.", values: emailOf(formData) };
  }
  redirect(safeRedirectPath(formData.get("next")));
}

export async function signUpAction(_prev: FormState, formData: FormData): Promise<FormState> {
  const parsed = signUpSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) return { status: "error", fieldErrors: fieldErrorsFrom(parsed.error), values: emailOf(formData) };

  const supabase = await createSupabaseServerClient();
  if (!supabase) return NOT_CONFIGURED;

  const role = formData.get("role");
  const next = typeof role === "string" && ["creator", "brand", "agency"].includes(role)
    ? `/onboarding?role=${role}`
    : "/onboarding";

  const { data, error } = await supabase.auth.signUp({
    email: parsed.data.email,
    password: parsed.data.password,
    options: { emailRedirectTo: callbackUrl(next) },
  });
  if (error) {
    if (error.code === "weak_password") {
      return { status: "error", fieldErrors: { password: [error.message] } };
    }
    if (error.code === "over_email_send_rate_limit" || error.status === 429) {
      return { status: "error", message: "Too many attempts. Please wait a minute and try again." };
    }
    return { status: "error", message: "We couldn't create your account. Please try again.", values: emailOf(formData) };
  }
  // Email confirmation disabled (local dev): a session exists immediately.
  if (data.session) redirect(next);
  return {
    status: "success",
    message: "Check your inbox — we've sent a link to confirm your email and finish setting up.",
  };
}

export async function forgotPasswordAction(_prev: FormState, formData: FormData): Promise<FormState> {
  const parsed = forgotPasswordSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) return { status: "error", fieldErrors: fieldErrorsFrom(parsed.error), values: emailOf(formData) };

  const supabase = await createSupabaseServerClient();
  if (!supabase) return NOT_CONFIGURED;

  await supabase.auth.resetPasswordForEmail(parsed.data.email, { redirectTo: callbackUrl("/reset-password") });
  // Same response whether or not the account exists.
  return { status: "success", message: "If an account exists for that email, a reset link is on its way." };
}

export async function resetPasswordAction(_prev: FormState, formData: FormData): Promise<FormState> {
  const parsed = resetPasswordSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) return { status: "error", fieldErrors: fieldErrorsFrom(parsed.error), values: emailOf(formData) };

  const supabase = await createSupabaseServerClient();
  if (!supabase) return NOT_CONFIGURED;

  const { data: userData } = await supabase.auth.getUser();
  if (!userData.user) {
    return { status: "error", message: "Your reset link has expired. Request a new one." };
  }
  const { error } = await supabase.auth.updateUser({ password: parsed.data.password });
  if (error) return { status: "error", message: "We couldn't update your password. Please try again." };
  redirect("/dashboard");
}
