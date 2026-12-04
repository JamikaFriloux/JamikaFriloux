import type { Metadata } from "next";
import Link from "next/link";
import { brand } from "@/config/brand";
import { NotConfiguredNotice } from "@/components/forms/not-configured-notice";
import { AuthHeading } from "../auth-heading";
import { SignUpForm } from "../auth-forms";

export const metadata: Metadata = { title: "Create your account" };

const ROLE_COPY: Record<string, string> = {
  creator: "Let's set up your creator workspace.",
  brand: "Let's set up your brand workspace.",
  agency: "Let's set up your agency workspace.",
};

export default async function SignUpPage({ searchParams }: { searchParams: Promise<{ role?: string }> }) {
  const { role } = await searchParams;
  const validRole = role && role in ROLE_COPY ? role : undefined;
  return (
    <>
      <AuthHeading
        title={`Join ${brand.name}`}
        subtitle={validRole ? ROLE_COPY[validRole] : "Create your account — you'll choose your workspace type next."}
      />
      <div className="space-y-5">
        <NotConfiguredNotice />
        <SignUpForm role={validRole} />
        <p className="text-center text-sm text-muted-foreground">
          Already have an account? <Link href="/login" className="font-medium text-primary hover:underline">Sign in</Link>
        </p>
      </div>
    </>
  );
}
