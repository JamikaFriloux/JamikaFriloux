import { requireRole } from "@/lib/auth/session";
import { AppShell } from "@/components/layout/app-shell";

export default async function CreatorLayout({ children }: { children: React.ReactNode }) {
  const ctx = await requireRole("creator");
  return <AppShell area="creator" ctx={ctx}>{children}</AppShell>;
}
