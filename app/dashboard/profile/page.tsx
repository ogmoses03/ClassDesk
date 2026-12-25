import type { Metadata } from "next";
import Link from "next/link";
import { ChevronRight } from "lucide-react";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { getViewer } from "@/lib/viewer";
import { formatWhen } from "@/lib/format";
import { CopyButton } from "@/components/copy-button";
import { DeleteAccount } from "@/components/delete-account";
import { InstallApp } from "@/components/install-app";
import { PushSetup } from "@/components/push-setup";
import { LogoutForm } from "@/components/logout-form";
import { PhoneForm } from "@/components/phone-form";
import { ThemeToggle } from "@/components/theme-toggle";
import { RepAccessForm } from "./rep-access-form";

export const metadata: Metadata = { title: "Profile" };

const ROLE_LABEL: Record<string, string> = {
  class_rep: "Class Rep",
  assistant_rep: "Assistant Class Rep",
  faculty_rep: "Faculty Rep",
};

const REQUEST_STATUS: Record<string, string> = {
  pending: "Waiting for review",
  approved: "Approved",
  rejected: "Not approved",
  revoked: "Removed",
};

interface RequestRow {
  id: string;
  role: string;
  status: string;
  requested_at: string;
}

function maskPhone(phone: string | null) {
  if (!phone) return "Not added";
  return `${phone.slice(0, 4)} ••• ••• ${phone.slice(-4)}`;
}

export default async function ProfilePage() {
  const { profile } = await getViewer();
  if (!profile) redirect("/onboarding");

  const supabase = await createClient();
  const [phoneResult, codeResult, rolesResult, requestsResult] = await Promise.all([
    supabase.rpc("get_my_phone"),
    supabase.rpc("get_my_class_code"),
    supabase.rpc("available_rep_roles"),
    supabase
      .from("rep_assignments")
      .select("id, role, status, requested_at")
      .eq("user_id", profile.id)
      .order("requested_at", { ascending: false })
      .limit(5),
  ]);

  const phone = (phoneResult.data ?? null) as string | null;
  const classCode = (codeResult.data ?? null) as string | null;
  const openRoles = (rolesResult.data ?? []) as string[];
  const requests = (requestsResult.data ?? []) as RequestRow[];
  const isRep = requests.some((r) => r.status === "approved");
  const hasLiveRequest = requests.some((r) => r.status === "pending");

  const rows = [
    { label: "Name", value: profile.full_name },
    { label: "Phone", value: maskPhone(phone) },
    { label: "Faculty", value: profile.classes.departments.faculties.name },
    { label: "Department", value: profile.classes.departments.name },
    { label: "Part", value: `Part ${profile.classes.level}` },
    { label: "Status", value: profile.status === "alumni" ? "Alumni" : "Active student" },
  ];

  return (
    <div className="space-y-10">
      <section>
        <h1 className="text-2xl font-semibold">Profile</h1>

        <dl className="mt-5 divide-y divide-hairline rounded-lg border border-hairline bg-surface">
          {rows.map((row) => (
            <div key={row.label} className="flex items-baseline justify-between gap-4 px-4 py-3">
              <dt className="text-sm text-muted">{row.label}</dt>
              <dd className="text-right font-medium">{row.value}</dd>
            </div>
          ))}
        </dl>

        {classCode ? (
          <div className="mt-4 flex items-center justify-between gap-3 rounded-lg border border-hairline bg-surface px-4 py-3">
            <div>
              <p className="text-sm text-muted">Your class code</p>
              <p className="select-all font-serif text-xl font-semibold tracking-widest">{classCode}</p>
              <p className="mt-0.5 text-sm text-muted">Share it with classmates in your department and part.</p>
            </div>
            <CopyButton text={classCode} label="Copy code" />
          </div>
        ) : null}

        <p className="mt-4 text-sm text-muted">
          Your part updates automatically at the start of each session. To change department, ask your faculty rep
          to approve a transfer.
        </p>
      </section>

      <section>
        <h2 className="text-lg font-semibold">Change phone number</h2>
        <div className="mt-3">
          <PhoneForm label="New phone number" />
        </div>
      </section>

      <section>
        <h2 className="text-lg font-semibold">Rep Request</h2>
        {isRep ? (
          <p className="mt-1 text-muted">
            You are a verified rep.{" "}
            <Link href="/rep/inbox" className="font-medium text-accent underline underline-offset-4">
              Open the rep workspace
            </Link>
          </p>
        ) : (
          <>
            {requests.length > 0 ? (
              <ul className="mt-3 divide-y divide-hairline rounded-lg border border-hairline bg-surface">
                {requests.map((r) => (
                  <li key={r.id} className="flex items-baseline justify-between gap-4 px-4 py-3">
                    <span>
                      {ROLE_LABEL[r.role] ?? r.role}
                      <span className="block text-sm text-muted">{formatWhen(r.requested_at)}</span>
                    </span>
                    <span className="text-sm font-medium">{REQUEST_STATUS[r.status] ?? r.status}</span>
                  </li>
                ))}
              </ul>
            ) : null}

            {!hasLiveRequest ? (
              <div className="mt-4">
                <RepAccessForm roles={openRoles} />
              </div>
            ) : null}
          </>
        )}
      </section>

      <section>
        <h2 className="text-lg font-semibold">Help and feedback</h2>
        <Link
          href="/dashboard/feedback"
          className="mt-3 flex items-center justify-between gap-3 rounded-3xl bg-surface p-4 shadow-[var(--shadow-soft)]"
        >
          <span>
            <span className="block font-medium">Report a bug, suggest a feature or leave a comment</span>
            <span className="block text-sm text-muted">It goes straight to the ClassDesk admin.</span>
          </span>
          <ChevronRight size={18} aria-hidden="true" className="shrink-0 text-muted" />
        </Link>
      </section>

      <section>
        <h2 className="text-lg font-semibold">Alerts</h2>
        <div className="mt-3">
          <PushSetup />
        </div>
      </section>

      <section>
        <h2 className="text-lg font-semibold">Install the app</h2>
        <div className="mt-3">
          <InstallApp />
        </div>
      </section>

      <section>
        <h2 className="text-lg font-semibold">Appearance</h2>
        <div className="mt-3">
          <ThemeToggle />
        </div>
      </section>

      <LogoutForm />

      <section>
        <h2 className="text-lg font-semibold">Delete account</h2>
        <div className="mt-3">
          <DeleteAccount />
        </div>
      </section>
    </div>
  );
}
