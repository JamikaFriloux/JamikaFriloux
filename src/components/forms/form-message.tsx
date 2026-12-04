import { Alert } from "@/components/ui/alert";
import type { FormState } from "@/lib/validation/form-state";

export function FormMessage({ state }: { state: FormState }) {
  if (state.status === "error" && state.message) return <Alert tone="error">{state.message}</Alert>;
  if (state.status === "success") return <Alert tone="success">{state.message}</Alert>;
  return null;
}
