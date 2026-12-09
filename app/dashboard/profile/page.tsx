import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { getViewer } from "@/lib/viewer";
import { ThemeToggle } from "@/components/theme-toggle";
import { Button } from "@/components/ui/button";

export const metadata: Metadata = { title: "Profile" };

export default async function ProfilePage() {
  const { profile } = await getViewer();
  if (!profile) redirect("/onboarding");

  const rows = [
    { label: "Name", value: profile.full_name },
    { label: "Matric number", value: profile.matric_number },
    { label: "Faculty", value: profile.classes.departments.faculties.name },
    { label: "Department", value: profile.classes.departments.name },
    { label: "Part", value: `Part ${profile.classes.level}` },
    { label: "Status", value: profile.status === "alumni" ? "Alumni" : "Active student" },
  ];

  return (
    <div>
      <h1 className="text-2xl font-semibold">Profile</h1>

      <dl className="mt-5 divide-y divide-hairline rounded-lg border border-hairline bg-surface">
        {rows.map((row) => (
          <div key={row.label} className="flex items-baseline justify-between gap-4 px-4 py-3">
            <dt className="text-sm text-muted">{row.label}</dt>
            <dd className="text-right font-medium">{row.value}</dd>
          </div>
        ))}
      </dl>

      <p className="mt-4 text-sm text-muted">
        Your part updates automatically at the start of each session. To change department, ask your faculty rep
        to approve a transfer.
      </p>

      <section className="mt-8">
        <h2 className="text-lg font-semibold">Appearance</h2>
        <p className="mt-1 text-sm text-muted">ClassDesk opens in light mode. Switch to dark if you prefer it.</p>
        <div className="mt-3">
          <ThemeToggle />
        </div>
      </section>

      <form action="/auth/signout" method="post" className="mt-8">
        <Button type="submit" variant="secondary">
          Log out
        </Button>
      </form>
    </div>
  );
}
