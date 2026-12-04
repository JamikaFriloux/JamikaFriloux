import { requireRole } from "@/lib/auth/session";
import { AppShell } from "@/components/layout/app-shell";

export default async function AgencyLayout({ children }: { children: React.ReactNode }) {
  const ctx = await requireRole("agency");
  return <AppShell area="agency" ctx={ctx}>{children}</AppShell>;
}
