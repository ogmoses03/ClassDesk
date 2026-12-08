"use client";

import { useActionState } from "react";
import Link from "next/link";
import { signInWithGoogleAction, signUpAction } from "../actions";
import { Field } from "@/components/field";
import { FormError } from "@/components/form-error";
import { GoogleButton } from "@/components/google-button";
import { SubmitButton } from "@/components/submit-button";

// Email sign-up needs a custom email sender (which needs a domain). Until that is set up,
// leave NEXT_PUBLIC_EMAIL_AUTH unset and students use Google only.
const emailAuth = process.env.NEXT_PUBLIC_EMAIL_AUTH === "true";

export default function SignUpPage() {
  const [state, action] = useActionState(signUpAction, undefined);

  return (
    <div>
      <h1 className="text-3xl font-semibold">Create your account</h1>
      <p className="mt-2 text-muted">
        Continue with Google, then join your class with a code from your class rep.
      </p>

      <form action={signInWithGoogleAction} className="mt-8">
        <GoogleButton label="Continue with Google" />
      </form>

      {emailAuth ? (
        <>
          <p className="my-6 text-center text-sm text-muted">or use your email</p>
          <form action={action} className="space-y-5" noValidate>
            <Field id="email" label="Email" type="email" autoComplete="email" inputMode="email" required />
            <Field
              id="password"
              label="Password"
              type="password"
              autoComplete="new-password"
              hint="At least 8 characters."
              required
              minLength={8}
            />
            <FormError message={state?.error} />
            <SubmitButton pendingText="Creating account">Create account</SubmitButton>
          </form>
        </>
      ) : null}

      <p className="mt-6 text-sm text-muted">
        Already have an account?{" "}
        <Link href="/login" className="font-medium text-accent underline underline-offset-4">
          Log in
        </Link>
      </p>
    </div>
  );
}
