"use client";

import { Suspense, useActionState } from "react";
import { useSearchParams } from "next/navigation";
import Link from "next/link";
import { resendConfirmationAction } from "../actions";
import { FormError } from "@/components/form-error";
import { SubmitButton } from "@/components/submit-button";

function CheckEmail() {
  const email = useSearchParams().get("email") ?? "";
  const [state, action] = useActionState(resendConfirmationAction, undefined);

  return (
    <div>
      <h1 className="text-3xl font-semibold">Check your email</h1>
      <p className="mt-2 text-muted">
        We sent a confirmation link to <span className="font-medium text-ink">{email}</span>. Open it on this
        phone to continue. If it is not in your inbox, look in spam.
      </p>

      <form action={action} className="mt-8 space-y-4">
        <input type="hidden" name="email" value={email} />
        <FormError message={state?.error} />
        {state?.message ? <p className="text-sm text-resolved">{state.message}</p> : null}
        <SubmitButton pendingText="Sending">Send the link again</SubmitButton>
      </form>

      <p className="mt-6 text-sm text-muted">
        Confirmed already?{" "}
        <Link href="/login" className="font-medium text-accent underline underline-offset-4">
          Log in
        </Link>
      </p>
    </div>
  );
}

export default function CheckEmailPage() {
  return (
    <Suspense>
      <CheckEmail />
    </Suspense>
  );
}
