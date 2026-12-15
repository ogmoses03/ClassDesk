"use server";

import { redirect } from "next/navigation";
import { headers } from "next/headers";
import { createClient } from "@/lib/supabase/server";
import type { FormState } from "@/lib/types";
import { dbMessage } from "@/lib/safe";

const EMAIL_PATTERN = /^\S+@\S+\.\S+$/;

// Email sign-up and log-in are switched off while Google is the only way in. The buttons are hidden,
// but these functions can be called directly by anyone, so they refuse here too.
const EMAIL_AUTH_ON = process.env.NEXT_PUBLIC_EMAIL_AUTH === "true";
const EMAIL_OFF = "Email sign-in is not available. Continue with Google.";

async function siteUrl() {
  if (process.env.NEXT_PUBLIC_SITE_URL) return process.env.NEXT_PUBLIC_SITE_URL.replace(/\/$/, "");
  const h = await headers();
  return h.get("origin") ?? "";
}

export async function signUpAction(_prev: FormState, formData: FormData): Promise<FormState> {
  if (!EMAIL_AUTH_ON) return { error: EMAIL_OFF };
  const email = String(formData.get("email") ?? "").trim().toLowerCase();
  const password = String(formData.get("password") ?? "");

  if (!EMAIL_PATTERN.test(email)) return { error: "Enter a valid email address." };
  if (password.length < 8) return { error: "Use at least 8 characters for your password." };

  const supabase = await createClient();
  const { data, error } = await supabase.auth.signUp({
    email,
    password,
    options: { emailRedirectTo: `${await siteUrl()}/auth/confirm` },
  });

  if (error) return { error: dbMessage(error) };

  // When an email is already registered, Supabase returns a user with no identities
  // instead of an error (so strangers cannot probe which emails exist).
  if (data.user && data.user.identities && data.user.identities.length === 0) {
    return { error: "An account with this email already exists. Log in instead." };
  }

  redirect(`/check-email?email=${encodeURIComponent(email)}`);
}

export async function logInAction(_prev: FormState, formData: FormData): Promise<FormState> {
  if (!EMAIL_AUTH_ON) return { error: EMAIL_OFF };
  const email = String(formData.get("email") ?? "").trim().toLowerCase();
  const password = String(formData.get("password") ?? "");

  if (!EMAIL_PATTERN.test(email) || !password) {
    return { error: "Enter your email and password." };
  }

  const supabase = await createClient();
  const { error } = await supabase.auth.signInWithPassword({ email, password });

  if (error) {
    if (error.code === "email_not_confirmed") {
      return { error: "Confirm your email first. Open the link we sent you, then log in." };
    }
    return { error: "That email and password do not match." };
  }

  // The home page sends reps to their inbox and everyone else to their updates.
  redirect("/");
}

export async function resendConfirmationAction(
  _prev: FormState,
  formData: FormData,
): Promise<FormState> {
  if (!EMAIL_AUTH_ON) return { error: EMAIL_OFF };
  const email = String(formData.get("email") ?? "").trim().toLowerCase();
  if (!EMAIL_PATTERN.test(email)) return { error: "Enter a valid email address." };

  const supabase = await createClient();
  const { error } = await supabase.auth.resend({
    type: "signup",
    email,
    options: { emailRedirectTo: `${await siteUrl()}/auth/confirm` },
  });

  if (error) return { error: "We could not resend the email yet. Wait a minute and try again." };
  return { message: "Sent again. It can take a minute to arrive." };
}

// Sign in (or sign up) with a Google account. Google has already verified the email,
// so no confirmation email is needed. Returning students land on the dashboard,
// new students continue to the onboarding screen.
export async function signInWithGoogleAction(): Promise<void> {
  const supabase = await createClient();
  const { data, error } = await supabase.auth.signInWithOAuth({
    provider: "google",
    options: {
      redirectTo: `${await siteUrl()}/auth/confirm?next=/onboarding`,
      queryParams: { prompt: "select_account" },
    },
  });

  if (error || !data.url) redirect("/login?error=oauth");
  redirect(data.url);
}
