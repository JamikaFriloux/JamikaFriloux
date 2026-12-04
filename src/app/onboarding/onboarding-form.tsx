"use client";

import { useActionState, useState } from "react";
import { ArrowLeft, ArrowRight, Building2, Check, Palette, Users } from "lucide-react";
import { brand } from "@/config/brand";
import { Button } from "@/components/ui/button";
import { Input, NativeSelect, Textarea } from "@/components/ui/input";
import { FormField } from "@/components/forms/form-field";
import { FormMessage } from "@/components/forms/form-message";
import { SubmitButton } from "@/components/forms/submit-button";
import { cn } from "@/lib/utils";
import { initialFormState, type FormState } from "@/lib/validation/form-state";
import {
  COMPANY_SIZES, INDUSTRIES, NICHES, ROSTER_SIZES, type SelectableRole,
} from "@/lib/validation/onboarding";
import { completeOnboardingAction } from "./actions";

const ROLE_OPTIONS: { value: SelectableRole; title: string; text: string; icon: typeof Palette }[] = [
  { value: "creator", title: "I'm a creator", text: "Find brand deals, plan content and track your income.", icon: Palette },
  { value: "brand", title: "I represent a brand", text: "Launch campaigns and partner with the right creators.", icon: Building2 },
  { value: "agency", title: "I run an agency", text: "Manage a roster of creators and their partnerships.", icon: Users },
];

const fe = (s: FormState, k: string) => (s.status === "error" ? s.fieldErrors?.[k] : undefined);

type Values = Record<"displayName" | "workspaceName" | "handle" | "location" | "bio" | "website" | "industry" | "companySize" | "rosterSize", string>;

const EMPTY: Values = {
  displayName: "", workspaceName: "", handle: "", location: "", bio: "", website: "", industry: "", companySize: "", rosterSize: "",
};

export function OnboardingForm({ initialRole, email }: { initialRole?: SelectableRole; email: string | null }) {
  const [state, action] = useActionState(completeOnboardingAction, initialFormState);
  const [role, setRole] = useState<SelectableRole | undefined>(initialRole);
  const [step, setStep] = useState<1 | 2>(1);
  const [values, setValues] = useState<Values>(EMPTY);
  const [niches, setNiches] = useState<string[]>([]);

  const bind = (key: keyof Values) => ({
    name: key,
    value: values[key],
    onChange: (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) =>
      setValues((v) => ({ ...v, [key]: e.target.value })),
  });

  const toggleNiche = (n: string) =>
    setNiches((cur) => (cur.includes(n) ? cur.filter((x) => x !== n) : cur.length >= 5 ? cur : [...cur, n]));

  return (
    <form action={action} className="mt-10 space-y-8" noValidate>
      <ol className="flex items-center gap-3 text-sm" aria-label="Progress">
        {["Account type", "Details"].map((label, i) => {
          const n = (i + 1) as 1 | 2;
          return (
            <li key={label} className="flex items-center gap-2" aria-current={step === n ? "step" : undefined}>
              <span className={cn("grid size-7 place-items-center rounded-full text-xs font-medium",
                step >= n ? "bg-primary text-primary-foreground" : "bg-muted text-muted-foreground")}>
                {step > n ? <Check className="size-3.5" aria-hidden /> : n}
              </span>
              <span className={step === n ? "font-medium" : "text-muted-foreground"}>{label}</span>
              {i === 0 && <span className="mx-1 h-px w-8 bg-border" aria-hidden />}
            </li>
          );
        })}
      </ol>

      <FormMessage state={state} />
      {role && <input type="hidden" name="role" value={role} />}

      {step === 1 && (
        <fieldset className="space-y-4">
          <legend className="mb-4 font-display text-2xl">How will you use your workspace?</legend>
          <div className="grid gap-4 sm:grid-cols-3">
            {ROLE_OPTIONS.map(({ value, title, text, icon: Icon }) => {
              const selected = role === value;
              return (
                <label
                  key={value}
                  className={cn(
                    "relative flex cursor-pointer flex-col gap-3 rounded-lg border-2 bg-surface p-5 transition-all duration-200 ease-soft hover:-translate-y-0.5 hover:shadow-lift has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-ring",
                    selected ? "border-primary shadow-lift" : "border-border",
                  )}
                >
                  <input type="radio" name="role-choice" value={value} checked={selected} onChange={() => setRole(value)} className="sr-only" />
                  <span className={cn("grid size-11 place-items-center rounded-full", selected ? "bg-primary text-primary-foreground" : "bg-accent text-berry-600")}>
                    <Icon className="size-5" aria-hidden />
                  </span>
                  <span className="font-medium">{title}</span>
                  <span className="text-sm text-muted-foreground">{text}</span>
                  {selected && <Check className="absolute right-4 top-4 size-5 text-primary" aria-hidden />}
                </label>
              );
            })}
          </div>
          <div className="flex justify-end pt-2">
            <Button type="button" disabled={!role} onClick={() => setStep(2)}>
              Continue <ArrowRight aria-hidden />
            </Button>
          </div>
        </fieldset>
      )}

      {step === 2 && role && (
        <div className="space-y-6 rounded-xl border border-border bg-surface p-6 shadow-soft sm:p-8">
          <FormField id="displayName" label="Your name" errors={fe(state, "displayName")} hint={email ? `Signed in as ${email}` : undefined}>
            <Input {...bind("displayName")} autoComplete="name" required />
          </FormField>

          {role === "creator" && (
            <>
              <div className="grid gap-6 sm:grid-cols-2">
                <FormField id="workspaceName" label="Creator or studio name" errors={fe(state, "workspaceName")}>
                  <Input {...bind("workspaceName")} placeholder="e.g. Ava Rose Studio" required />
                </FormField>
                <FormField id="handle" label={`${brand.name} handle`} hint="Used for your future public media kit." errors={fe(state, "handle")}>
                  <Input {...bind("handle")} placeholder="ava.rose" autoCapitalize="none" spellCheck={false} required />
                </FormField>
              </div>
              <fieldset className="space-y-3" aria-describedby={fe(state, "niches") ? "niches-error" : "niches-hint"}>
                <legend className="text-sm font-medium">Your niches</legend>
                <p id="niches-hint" className="text-xs text-muted-foreground">Pick up to five. {niches.length}/5 selected.</p>
                <div className="flex flex-wrap gap-2">
                  {NICHES.map((n) => {
                    const on = niches.includes(n);
                    return (
                      <label key={n} className={cn(
                        "cursor-pointer rounded-full border px-4 py-2 text-sm transition-colors has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-ring",
                        on ? "border-primary bg-primary text-primary-foreground" : "border-border bg-cream-50 hover:bg-accent",
                      )}>
                        <input type="checkbox" name="niches" value={n} checked={on} onChange={() => toggleNiche(n)} className="sr-only" />
                        {n}
                      </label>
                    );
                  })}
                </div>
                {fe(state, "niches") && <p id="niches-error" className="text-xs text-destructive">{fe(state, "niches")?.[0]}</p>}
              </fieldset>
              <FormField id="location" label="Location (optional)" errors={fe(state, "location")}>
                <Input {...bind("location")} placeholder="City, country" autoComplete="address-level2" />
              </FormField>
              <FormField id="bio" label="Short bio (optional)" errors={fe(state, "bio")} hint={`${values.bio.length}/500`}>
                <Textarea {...bind("bio")} maxLength={500} placeholder="What do you create, and for whom?" />
              </FormField>
            </>
          )}

          {role === "brand" && (
            <>
              <FormField id="workspaceName" label="Company name" errors={fe(state, "workspaceName")}>
                <Input {...bind("workspaceName")} autoComplete="organization" required />
              </FormField>
              <FormField id="website" label="Website (optional)" errors={fe(state, "website")}>
                <Input {...bind("website")} type="url" inputMode="url" placeholder="https://yourbrand.com" />
              </FormField>
              <div className="grid gap-6 sm:grid-cols-2">
                <FormField id="industry" label="Industry" errors={fe(state, "industry")}>
                  <NativeSelect {...bind("industry")} required>
                    <option value="" disabled>Choose…</option>
                    {INDUSTRIES.map((i) => <option key={i} value={i}>{i}</option>)}
                  </NativeSelect>
                </FormField>
                <FormField id="companySize" label="Company size" errors={fe(state, "companySize")}>
                  <NativeSelect {...bind("companySize")} required>
                    <option value="" disabled>Choose…</option>
                    {COMPANY_SIZES.map((s) => <option key={s} value={s}>{s} people</option>)}
                  </NativeSelect>
                </FormField>
              </div>
            </>
          )}

          {role === "agency" && (
            <>
              <FormField id="workspaceName" label="Agency name" errors={fe(state, "workspaceName")}>
                <Input {...bind("workspaceName")} autoComplete="organization" required />
              </FormField>
              <div className="grid gap-6 sm:grid-cols-2">
                <FormField id="website" label="Website (optional)" errors={fe(state, "website")}>
                  <Input {...bind("website")} type="url" inputMode="url" placeholder="https://youragency.com" />
                </FormField>
                <FormField id="rosterSize" label="Creators on your roster" errors={fe(state, "rosterSize")}>
                  <NativeSelect {...bind("rosterSize")} required>
                    <option value="" disabled>Choose…</option>
                    {ROSTER_SIZES.map((s) => <option key={s} value={s}>{s}</option>)}
                  </NativeSelect>
                </FormField>
              </div>
            </>
          )}

          <div className="flex flex-col-reverse gap-3 pt-2 sm:flex-row sm:justify-between">
            <Button type="button" variant="ghost" onClick={() => setStep(1)}>
              <ArrowLeft aria-hidden /> Back
            </Button>
            <SubmitButton pendingLabel="Creating your workspace…">Create my workspace</SubmitButton>
          </div>
        </div>
      )}
    </form>
  );
}
