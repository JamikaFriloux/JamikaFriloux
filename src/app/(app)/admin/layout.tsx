import { requireRole } from "@/lib/auth/session";
import { AppShell } from "@/components/layout/app-shell";

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const ctx = await requireRole("admin");
  return <AppShell area="admin" ctx={ctx}>{children}</AppShell>;
}
