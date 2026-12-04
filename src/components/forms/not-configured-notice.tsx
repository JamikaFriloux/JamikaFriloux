import { Alert } from "@/components/ui/alert";
import { isSupabaseConfigured } from "@/lib/supabase/env";

/** Shown on auth screens when Supabase env vars are missing, so nobody mistakes the UI for a working backend. */
export function NotConfiguredNotice() {
  if (isSupabaseConfigured()) return null;
  return (
    <Alert tone="info">
      <strong className="font-medium">Development mode:</strong> Supabase is not configured, so sign-in is disabled.
      Copy <code>.env.example</code> to <code>.env.local</code> and add your project keys.
    </Alert>
  );
}
