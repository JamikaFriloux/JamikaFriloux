import type { Metadata } from "next";
import { requireUser } from "@/lib/auth/session";
import { AuthHeading } from "../auth-heading";
import { ResetPasswordForm } from "../auth-forms";

export const metadata: Metadata = { title: "Choose a new password" };

export default async function ResetPasswordPage() {
  // The recovery link signs the user in via /auth/callback; without that session this page is unavailable.
  await requireUser("/reset-password");
  return (
    <>
      <AuthHeading title="Choose a new password" />
      <ResetPasswordForm />
    </>
  );
}
