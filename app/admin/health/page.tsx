import type { Metadata } from "next";
import { createClient } from "@/lib/supabase/server";
import { dbMessage } from "@/lib/safe";
import { formatWhen } from "@/lib/format";
import { cn } from "@/lib/utils";

export const metadata: Metadata = { title: "Health" };

interface Health {
  db_mb: number;
  db_limit_mb: number;
  accounts: number;
  students: number;
  reps: number;
  chats: number;
  messages_24h: number;
  alert_phones: number;
  alert_failures_24h: number;
  errors_24h: number;
  join_fails_1h: number;
  last_alerts: { kind: string; at: string }[];
}

interface ErrorGroup {
  message: string;
  path: string | null;
  occurrences: number;
  last_seen: string;
}

const ALERT_LABEL: Record<string, string> = {
  db_size: "Database nearly full",
  push_failing: "Phone alerts failing",
  join_attack: "Many wrong class-code attempts",
  error_spike: "App errors spiking",
};

function Stat({ label, value, note, warn }: { label: string; value: string | number; note?: string; warn?: boolean }) {
  return (
    <div className="rounded-2xl bg-surface p-4 shadow-[var(--shadow-soft)]">
      <p className="text-sm text-muted">{label}</p>
      <p className={cn("mt-1 font-serif text-2xl font-semibold", warn && "text-urgent")}>{value}</p>
      {note ? <p className="mt-0.5 text-xs text-muted">{note}</p> : null}
    </div>
  );
}

export default async function AdminHealthPage() {
  const supabase = await createClient();
  const [healthResult, errorsResult] = await Promise.all([supabase.rpc("admin_health"), supabase.rpc("admin_recent_errors")]);

  if (healthResult.error) {
    return (
      <div>
        <h1 className="text-2xl font-semibold">Health</h1>
        <p role="alert" className="mt-4 text-urgent">
          {dbMessage(healthResult.error)}
        </p>
      </div>
    );
  }

  const h = healthResult.data as Health;
  const errors = (errorsResult.data ?? []) as ErrorGroup[];
  const dbPercent = Math.round((h.db_mb / h.db_limit_mb) * 100);

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-semibold">Health</h1>
        <p className="mt-1 text-muted">How ClassDesk is doing right now. You also get a phone alert when something looks wrong.</p>
      </div>

      <section className="grid grid-cols-2 gap-3">
        <Stat label="Database" value={`${h.db_mb} MB`} note={`${dbPercent}% of ${h.db_limit_mb} MB`} warn={dbPercent >= 80} />
        <Stat label="Accounts" value={h.accounts} note={`${h.students} active students, ${h.reps} reps`} />
        <Stat label="Chats" value={h.chats} note={`${h.messages_24h} messages in 24 hours`} />
        <Stat label="Phones with alerts" value={h.alert_phones} note={`${h.alert_failures_24h} failed in 24 hours`} warn={h.alert_failures_24h >= 10} />
        <Stat label="App errors (24 h)" value={h.errors_24h} warn={h.errors_24h >= 25} />
        <Stat label="Wrong join attempts (1 h)" value={h.join_fails_1h} warn={h.join_fails_1h >= 40} />
      </section>

      <section>
        <h2 className="text-lg font-semibold">Recent errors</h2>
        {errors.length === 0 ? (
          <p className="mt-2 text-muted">No errors reported in the last 7 days.</p>
        ) : (
          <ul className="mt-3 divide-y divide-hairline overflow-hidden rounded-2xl bg-surface shadow-[var(--shadow-soft)]">
            {errors.map((e) => (
              <li key={`${e.message}-${e.path}`} className="px-4 py-3">
                <p className="break-words text-sm font-medium">{e.message}</p>
                <p className="mt-0.5 text-xs text-muted">
                  {e.path ?? "unknown page"} · {e.occurrences} time{e.occurrences === 1 ? "" : "s"} · last {formatWhen(e.last_seen)}
                </p>
              </li>
            ))}
          </ul>
        )}
      </section>

      <section>
        <h2 className="text-lg font-semibold">Recent system alerts</h2>
        {h.last_alerts.length === 0 ? (
          <p className="mt-2 text-muted">None yet.</p>
        ) : (
          <ul className="mt-3 space-y-1 text-sm">
            {h.last_alerts.map((a) => (
              <li key={a.kind}>
                <span className="font-medium">{ALERT_LABEL[a.kind] ?? a.kind}</span> <span className="text-muted">· {formatWhen(a.at)}</span>
              </li>
            ))}
          </ul>
        )}
      </section>

      <section className="rounded-2xl bg-surface p-4 shadow-[var(--shadow-soft)]">
        <h2 className="font-semibold">Free uptime monitor (recommended)</h2>
        <p className="mt-1 text-sm text-muted">
          Create a free account at uptimerobot.com, add an HTTP(S) monitor for <span className="font-medium text-ink">/api/health</span> on your site, and turn on
          email alerts. It checks every 5 minutes and tells you if ClassDesk or its database stops answering.
        </p>
      </section>
    </div>
  );
}
