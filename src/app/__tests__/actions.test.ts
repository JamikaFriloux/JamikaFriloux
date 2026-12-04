/**
 * Server-action tests with a mocked Supabase client. They verify validation, error mapping,
 * redirect targets and that authorization is checked server-side before any write.
 */
const redirect = vi.fn((url: string) => {
  throw Object.assign(new Error(`REDIRECT ${url}`), { url });
});
vi.mock("next/navigation", () => ({ redirect: (u: string) => redirect(u) }));

const auth = {
  signInWithPassword: vi.fn(),
  signUp: vi.fn(),
  resetPasswordForEmail: vi.fn(),
  getUser: vi.fn(),
  updateUser: vi.fn(),
};
const rpc = vi.fn();
let configured = true;
vi.mock("@/lib/supabase/server", () => ({
  createSupabaseServerClient: async () => (configured ? { auth, rpc } : null),
}));

const session = vi.fn();
vi.mock("@/lib/auth/session", () => ({ getSessionContext: () => session() }));

import { signInAction, signUpAction, forgotPasswordAction } from "../(auth)/actions";
import { completeOnboardingAction } from "../onboarding/actions";
import { initialFormState } from "@/lib/validation/form-state";

const fd = (o: Record<string, string | string[]>) => {
  const f = new FormData();
  for (const [k, v] of Object.entries(o)) for (const x of [v].flat()) f.append(k, x);
  return f;
};
const redirectedTo = async (p: Promise<unknown>) => {
  try {
    await p;
  } catch (e) {
    return (e as { url?: string }).url;
  }
  return undefined;
};

beforeEach(() => {
  vi.clearAllMocks();
  configured = true;
});

describe("signInAction", () => {
  it("returns field errors without calling Supabase for invalid input", async () => {
    const r = await signInAction(initialFormState, fd({ email: "nope", password: "" }));
    expect(r.status).toBe("error");
    expect(auth.signInWithPassword).not.toHaveBeenCalled();
  });

  it("uses a generic message for bad credentials and echoes only the email", async () => {
    auth.signInWithPassword.mockResolvedValue({ error: { code: "invalid_credentials" } });
    const r = await signInAction(initialFormState, fd({ email: "a@b.co", password: "wrongpass" }));
    expect(r).toMatchObject({ status: "error", message: expect.stringMatching(/didn't work/), values: { email: "a@b.co" } });
    expect(JSON.stringify(r)).not.toContain("wrongpass");
  });

  it("redirects to a safe next path on success, never off-site", async () => {
    auth.signInWithPassword.mockResolvedValue({ error: null });
    expect(await redirectedTo(signInAction(initialFormState, fd({ email: "a@b.co", password: "x", next: "/brand" })))).toBe("/brand");
    expect(await redirectedTo(signInAction(initialFormState, fd({ email: "a@b.co", password: "x", next: "//evil.com" })))).toBe("/dashboard");
  });

  it("reports when Supabase is not configured", async () => {
    configured = false;
    const r = await signInAction(initialFormState, fd({ email: "a@b.co", password: "x" }));
    expect(r).toMatchObject({ status: "error", message: expect.stringMatching(/not configured/) });
  });
});

describe("signUpAction", () => {
  const valid = { email: "a@b.co", password: "goodpassword1", acceptTerms: "on" };

  it("asks the user to confirm their email when no session is returned", async () => {
    auth.signUp.mockResolvedValue({ data: { session: null }, error: null });
    const r = await signUpAction(initialFormState, fd({ ...valid, role: "creator" }));
    expect(r).toMatchObject({ status: "success" });
    const opts = auth.signUp.mock.calls[0]![0].options;
    expect(opts.emailRedirectTo).toContain("/auth/callback?next=%2Fonboarding%3Frole%3Dcreator");
  });

  it("ignores unknown role hints (cannot pre-select admin)", async () => {
    auth.signUp.mockResolvedValue({ data: { session: null }, error: null });
    await signUpAction(initialFormState, fd({ ...valid, role: "admin" }));
    expect(auth.signUp.mock.calls[0]![0].options.emailRedirectTo).toContain("next=%2Fonboarding");
    expect(auth.signUp.mock.calls[0]![0].options.emailRedirectTo).not.toContain("admin");
  });

  it("rejects weak passwords before contacting Supabase", async () => {
    const r = await signUpAction(initialFormState, fd({ ...valid, password: "short" }));
    expect(r.status === "error" && r.fieldErrors?.password).toBeTruthy();
    expect(auth.signUp).not.toHaveBeenCalled();
  });
});

describe("forgotPasswordAction", () => {
  it("returns the same message whether or not the account exists", async () => {
    auth.resetPasswordForEmail.mockResolvedValue({ error: { message: "User not found" } });
    const r = await forgotPasswordAction(initialFormState, fd({ email: "ghost@b.co" }));
    expect(r).toMatchObject({ status: "success", message: expect.stringMatching(/If an account exists/) });
  });
});

describe("completeOnboardingAction", () => {
  const creator = { role: "creator", displayName: "Ava", workspaceName: "Ava Studio", handle: "ava", niches: ["Beauty"] };
  const freshUser = { userId: "u1", accountRole: null, onboarded: false, isPlatformAdmin: false };

  it("redirects anonymous users to sign-in without writing", async () => {
    session.mockResolvedValue(null);
    expect(await redirectedTo(completeOnboardingAction(initialFormState, fd(creator)))).toBe("/login?next=/onboarding");
    expect(rpc).not.toHaveBeenCalled();
  });

  it("does not let an onboarded user re-run onboarding", async () => {
    session.mockResolvedValue({ ...freshUser, accountRole: "brand", onboarded: true });
    expect(await redirectedTo(completeOnboardingAction(initialFormState, fd(creator)))).toBe("/brand");
    expect(rpc).not.toHaveBeenCalled();
  });

  it("refuses the admin role at validation", async () => {
    session.mockResolvedValue(freshUser);
    const r = await completeOnboardingAction(initialFormState, fd({ ...creator, role: "admin" }));
    expect(r.status).toBe("error");
    expect(rpc).not.toHaveBeenCalled();
  });

  it("calls the RPC and redirects to the role home", async () => {
    session.mockResolvedValue(freshUser);
    rpc.mockResolvedValue({ error: null });
    expect(await redirectedTo(completeOnboardingAction(initialFormState, fd(creator)))).toBe("/creator");
    expect(rpc).toHaveBeenCalledWith("complete_onboarding", expect.objectContaining({ p_role: "creator" }));
  });

  it("maps a duplicate handle to a field error", async () => {
    session.mockResolvedValue(freshUser);
    rpc.mockResolvedValue({ error: { code: "23505", message: 'duplicate key value violates unique constraint "creator_profiles_handle_key"' } });
    const r = await completeOnboardingAction(initialFormState, fd(creator));
    expect(r).toMatchObject({ status: "error", fieldErrors: { handle: ["That handle is already taken."] } });
  });
});
