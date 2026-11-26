"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";

import { friendlyAuthError } from "@/lib/auth/errors";
import { safeNextPath } from "@/lib/auth/redirects";
import { createSupabaseServerClient } from "@/lib/db/server";
import { getSupabasePublicConfig, getSiteUrl } from "@/lib/env";
import { EMPTY_FORM_STATE, errorState, successState, type FormState } from "@/lib/forms";

const emailSchema = z.string().trim().email("Enter a valid email address.");
const passwordSchema = z
  .string()
  .min(8, "Use at least 8 characters.")
  .max(72, "Use 72 characters or fewer.");

const signInSchema = z.object({
  email: emailSchema,
  password: z.string().min(1, "Enter your password."),
  next: z.string().optional(),
});

const signUpSchema = z.object({
  fullName: z.string().trim().min(2, "Enter your full name.").max(120),
  email: emailSchema,
  password: passwordSchema,
});

const resetRequestSchema = z.object({
  email: emailSchema,
});

const resetPasswordSchema = z
  .object({
    password: passwordSchema,
    confirmPassword: z.string(),
  })
  .refine((values) => values.password === values.confirmPassword, {
    message: "Passwords do not match.",
    path: ["confirmPassword"],
  });

function firstIssue(error: z.ZodError): string {
  return error.issues[0]?.message ?? "Check the form and try again.";
}

function ensureConfigured(): string | null {
  if (!getSupabasePublicConfig()) {
    return "Supabase is not configured yet. Add the project URL and anon key to .env.local.";
  }
  return null;
}

export async function signInAction(
  _previous: FormState = EMPTY_FORM_STATE,
  formData: FormData,
): Promise<FormState> {
  const configError = ensureConfigured();
  if (configError) return errorState(configError);

  const parsed = signInSchema.safeParse({
    email: formData.get("email"),
    password: formData.get("password"),
    next: formData.get("next") || undefined,
  });

  if (!parsed.success) return errorState(firstIssue(parsed.error));

  const supabase = await createSupabaseServerClient();
  const { error } = await supabase.auth.signInWithPassword({
    email: parsed.data.email,
    password: parsed.data.password,
  });

  if (error) return errorState(friendlyAuthError(error.message));

  revalidatePath("/", "layout");
  redirect(safeNextPath(parsed.data.next, "/dashboard"));
}

export async function signUpAction(
  _previous: FormState = EMPTY_FORM_STATE,
  formData: FormData,
): Promise<FormState> {
  const configError = ensureConfigured();
  if (configError) return errorState(configError);

  const parsed = signUpSchema.safeParse({
    fullName: formData.get("fullName"),
    email: formData.get("email"),
    password: formData.get("password"),
  });

  if (!parsed.success) return errorState(firstIssue(parsed.error));

  const supabase = await createSupabaseServerClient();
  const { data, error } = await supabase.auth.signUp({
    email: parsed.data.email,
    password: parsed.data.password,
    options: {
      emailRedirectTo: `${getSiteUrl()}/auth/callback?next=/onboarding`,
      data: { full_name: parsed.data.fullName },
    },
  });

  if (error) return errorState(friendlyAuthError(error.message));

  if (data.session) {
    revalidatePath("/", "layout");
    redirect("/onboarding");
  }

  return successState(
    "Check your inbox for a confirmation link. After confirming, you will create your firm workspace.",
  );
}

export async function requestPasswordResetAction(
  _previous: FormState = EMPTY_FORM_STATE,
  formData: FormData,
): Promise<FormState> {
  const configError = ensureConfigured();
  if (configError) return errorState(configError);

  const parsed = resetRequestSchema.safeParse({ email: formData.get("email") });
  if (!parsed.success) return errorState(firstIssue(parsed.error));

  const supabase = await createSupabaseServerClient();
  const { error } = await supabase.auth.resetPasswordForEmail(parsed.data.email, {
    redirectTo: `${getSiteUrl()}/auth/callback?next=/reset-password`,
  });

  if (error) return errorState(friendlyAuthError(error.message));

  return successState(
    "If an account exists for that address, a password reset link is on its way.",
  );
}

export async function updatePasswordAction(
  _previous: FormState = EMPTY_FORM_STATE,
  formData: FormData,
): Promise<FormState> {
  const configError = ensureConfigured();
  if (configError) return errorState(configError);

  const parsed = resetPasswordSchema.safeParse({
    password: formData.get("password"),
    confirmPassword: formData.get("confirmPassword"),
  });

  if (!parsed.success) return errorState(firstIssue(parsed.error));

  const supabase = await createSupabaseServerClient();
  const { error } = await supabase.auth.updateUser({ password: parsed.data.password });

  if (error) return errorState(friendlyAuthError(error.message));

  revalidatePath("/", "layout");
  redirect("/dashboard");
}

export async function signOutAction(): Promise<void> {
  const supabase = await createSupabaseServerClient();
  await supabase.auth.signOut();
  revalidatePath("/", "layout");
  redirect("/sign-in");
}
