import { requireRole } from "@/lib/auth/session";
import { AppShell } from "@/components/layout/app-shell";

export default async function BrandLayout({ children }: { children: React.ReactNode }) {
  const ctx = await requireRole("brand");
  return <AppShell area="brand" ctx={ctx}>{children}</AppShell>;
}
