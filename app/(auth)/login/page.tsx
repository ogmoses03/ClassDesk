"use client";

import { Suspense, useActionState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { logInAction, signInWithGoogleAction } from "../actions";
import { Field } from "@/components/field";
import { FormError } from "@/components/form-error";
import { GoogleButton } from "@/components/google-button";
import { SubmitButton } from "@/components/submit-button";

const emailAuth = process.env.NEXT_PUBLIC_EMAIL_AUTH === "true";

function LogInForm() {
  const [state, action] = useActionState(logInAction, undefined);
  const params = useSearchParams();
  const error = params.get("error");
  const deleted = params.get("deleted") === "1";

  const pageError =
    error === "confirm"
      ? "That confirmation link is invalid or has expired. Log in, or sign up again to get a new link."
      : error === "oauth"
        ? "Google sign-in did not finish. Try again, and if it keeps failing, open ClassDesk in Chrome or Safari."
        : undefined;

  return (
    <div>
      <h1 className="text-3xl font-semibold">Log in</h1>
      <p className="mt-2 text-muted">Welcome back. Your class is waiting.</p>

      <div className="mt-8 space-y-5">
        {deleted ? (
          <p role="status" className="rounded-xl border border-resolved/30 bg-resolved/10 px-3 py-2 text-sm text-resolved">
            Your account was deleted.
          </p>
        ) : null}
        <FormError message={pageError} />
        <form action={signInWithGoogleAction}>
          <GoogleButton label="Continue with Google" />
        </form>
      </div>

      {emailAuth ? (
        <>
          <p className="my-6 text-center text-sm text-muted">or use your email</p>
          <form action={action} className="space-y-5" noValidate>
            <Field id="email" label="Email" type="email" autoComplete="email" inputMode="email" required />
            <Field
              id="password"
              label="Password"
              type="password"
              autoComplete="current-password"
              required
            />
            <FormError message={state?.error} />
            <SubmitButton pendingText="Logging in">Log in</SubmitButton>
          </form>
        </>
      ) : null}

      <p className="mt-6 text-sm text-muted">
        New to ClassDesk?{" "}
        <Link href="/signup" className="font-medium text-accent underline underline-offset-4">
          Create a student account
        </Link>
      </p>
    </div>
  );
}

export default function LogInPage() {
  // useSearchParams needs a Suspense boundary so the page can still be prebuilt.
  return (
    <Suspense>
      <LogInForm />
    </Suspense>
  );
}
