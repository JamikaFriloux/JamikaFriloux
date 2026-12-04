import { redirect } from "next/navigation";
import { requireUser } from "@/lib/auth/session";
import { resolveHomePath } from "@/lib/auth/access";

/** Stable entry point after sign-in: sends each user to the home for their role. */
export default async function DashboardRedirect() {
  const ctx = await requireUser("/dashboard");
  redirect(resolveHomePath(ctx));
}
