import type { Metadata } from "next";
import Link from "next/link";
import { brand } from "@/config/brand";
import { Alert } from "@/components/ui/alert";
import { NotConfiguredNotice } from "@/components/forms/not-configured-notice";
import { safeRedirectPath } from "@/lib/safe-redirect";
import { AuthHeading } from "../auth-heading";
import { SignInForm } from "../auth-forms";

export const metadata: Metadata = { title: "Sign in" };

const ERRORS: Record<string, string> = {
  link: "That link is invalid or has expired. Please try again.",
  "not-configured": "Authentication is not configured for this environment yet.",
};

export default async function LoginPage({ searchParams }: { searchParams: Promise<{ next?: string; error?: string }> }) {
  const { next, error } = await searchParams;
  const safeNext = next ? safeRedirectPath(next) : undefined;
  return (
    <>
      <AuthHeading title="Welcome back" subtitle={`Sign in to your ${brand.name} workspace.`} />
      <div className="space-y-5">
        <NotConfiguredNotice />
        {error && ERRORS[error] && <Alert tone="error">{ERRORS[error]}</Alert>}
        <SignInForm next={safeNext} />
        <p className="text-center text-sm text-muted-foreground">
          New to {brand.name}? <Link href="/signup" className="font-medium text-primary hover:underline">Create an account</Link>
        </p>
      </div>
    </>
  );
}
