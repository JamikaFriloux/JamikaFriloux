import type { z } from "zod";

/** Uniform result for server actions used with useActionState. */
export type FormState =
  | { status: "idle" }
  | {
      status: "error";
      message?: string;
      fieldErrors?: Record<string, string[]>;
      /** Non-sensitive values echoed back so the form can repopulate (never passwords). */
      values?: Record<string, string>;
    }
  | { status: "success"; message: string };

export const initialFormState: FormState = { status: "idle" };

export function fieldErrorsFrom(error: z.ZodError): Record<string, string[]> {
  const out: Record<string, string[]> = {};
  for (const issue of error.issues) {
    const key = String(issue.path[0] ?? "form");
    (out[key] ??= []).push(issue.message);
  }
  return out;
}
