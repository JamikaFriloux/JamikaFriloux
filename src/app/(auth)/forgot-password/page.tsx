import type { Metadata } from "next";
import Link from "next/link";
import { NotConfiguredNotice } from "@/components/forms/not-configured-notice";
import { AuthHeading } from "../auth-heading";
import { ForgotPasswordForm } from "../auth-forms";

export const metadata: Metadata = { title: "Reset your password" };

export default function ForgotPasswordPage() {
  return (
    <>
      <AuthHeading title="Reset your password" subtitle="Enter your email and we'll send you a secure link." />
      <div className="space-y-5">
        <NotConfiguredNotice />
        <ForgotPasswordForm />
        <p className="text-center text-sm text-muted-foreground">
          <Link href="/login" className="font-medium text-primary hover:underline">Back to sign in</Link>
        </p>
      </div>
    </>
  );
}
