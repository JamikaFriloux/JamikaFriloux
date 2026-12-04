"use client";

import Link from "next/link";
import { useActionState } from "react";
import { Input } from "@/components/ui/input";
import { FormField } from "@/components/forms/form-field";
import { FormMessage } from "@/components/forms/form-message";
import { SubmitButton } from "@/components/forms/submit-button";
import { initialFormState, type FormState } from "@/lib/validation/form-state";
import { PASSWORD_MIN } from "@/lib/validation/auth";
import { forgotPasswordAction, resetPasswordAction, signInAction, signUpAction } from "./actions";

const fe = (s: FormState, k: string) => (s.status === "error" ? s.fieldErrors?.[k] : undefined);
const val = (s: FormState, k: string) => (s.status === "error" ? s.values?.[k] : undefined);

export function SignInForm({ next }: { next?: string }) {
  const [state, action] = useActionState(signInAction, initialFormState);
  return (
    <form action={action} className="space-y-5" noValidate>
      <FormMessage state={state} />
      {next && <input type="hidden" name="next" value={next} />}
      <FormField id="email" label="Email" errors={fe(state, "email")}>
        <Input name="email" type="email" autoComplete="email" required placeholder="you@studio.com" defaultValue={val(state, "email")} />
      </FormField>
      <FormField
        id="password"
        label={
          <span className="flex w-full items-center justify-between">
            Password
            <Link href="/forgot-password" className="text-xs font-normal text-primary hover:underline">Forgot password?</Link>
          </span>
        }
        errors={fe(state, "password")}
      >
        <Input name="password" type="password" autoComplete="current-password" required />
      </FormField>
      <SubmitButton className="w-full" pendingLabel="Signing in…">Sign in</SubmitButton>
    </form>
  );
}

export function SignUpForm({ role }: { role?: string }) {
  const [state, action] = useActionState(signUpAction, initialFormState);
  if (state.status === "success") return <FormMessage state={state} />;
  return (
    <form action={action} className="space-y-5" noValidate>
      <FormMessage state={state} />
      {role && <input type="hidden" name="role" value={role} />}
      <FormField id="email" label="Email" errors={fe(state, "email")}>
        <Input name="email" type="email" autoComplete="email" required placeholder="you@studio.com" defaultValue={val(state, "email")} />
      </FormField>
      <FormField id="password" label="Password" hint={`At least ${PASSWORD_MIN} characters, with a letter and a number.`} errors={fe(state, "password")}>
        <Input name="password" type="password" autoComplete="new-password" required minLength={PASSWORD_MIN} />
      </FormField>
      <div className="space-y-2">
        <label className="flex items-start gap-3 text-sm text-muted-foreground">
          <input type="checkbox" name="acceptTerms" className="mt-0.5 size-4 accent-[var(--primary)]" aria-describedby="terms-error" />
          <span>I agree to the Terms of Service and Privacy Policy.</span>
        </label>
        {fe(state, "acceptTerms") && <p id="terms-error" className="text-xs text-destructive">{fe(state, "acceptTerms")?.[0]}</p>}
      </div>
      <SubmitButton className="w-full" pendingLabel="Creating account…">Create account</SubmitButton>
    </form>
  );
}

export function ForgotPasswordForm() {
  const [state, action] = useActionState(forgotPasswordAction, initialFormState);
  if (state.status === "success") return <FormMessage state={state} />;
  return (
    <form action={action} className="space-y-5" noValidate>
      <FormMessage state={state} />
      <FormField id="email" label="Email" errors={fe(state, "email")}>
        <Input name="email" type="email" autoComplete="email" required defaultValue={val(state, "email")} />
      </FormField>
      <SubmitButton className="w-full" pendingLabel="Sending…">Send reset link</SubmitButton>
    </form>
  );
}

export function ResetPasswordForm() {
  const [state, action] = useActionState(resetPasswordAction, initialFormState);
  return (
    <form action={action} className="space-y-5" noValidate>
      <FormMessage state={state} />
      <FormField id="password" label="New password" hint={`At least ${PASSWORD_MIN} characters, with a letter and a number.`} errors={fe(state, "password")}>
        <Input name="password" type="password" autoComplete="new-password" required />
      </FormField>
      <FormField id="confirmPassword" label="Confirm new password" errors={fe(state, "confirmPassword")}>
        <Input name="confirmPassword" type="password" autoComplete="new-password" required />
      </FormField>
      <SubmitButton className="w-full" pendingLabel="Saving…">Update password</SubmitButton>
    </form>
  );
}
