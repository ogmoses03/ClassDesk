"use client";

import { useState } from "react";
import type { ScopeOption } from "@/lib/rep";
import { Select } from "@/components/ui/select";
import { cn } from "@/lib/utils";

export interface DepartmentOption {
  id: string;
  name: string;
  faculty_id: string;
}

// Where a post goes. A class rep posts to their class. A faculty rep chooses the whole faculty,
// or just the departments they pick (one or several).
export function ScopeAudience({ options, departments }: { options: ScopeOption[]; departments: DepartmentOption[] }) {
  const [scope, setScope] = useState(options[0]?.value ?? "");
  const [audience, setAudience] = useState<"all" | "departments">("all");

  const selected = options.find((o) => o.value === scope);
  const choices =
    selected?.scope_type === "faculty" ? departments.filter((d) => d.faculty_id === selected.faculty_id) : [];

  return (
    <div className="space-y-4">
      {options.length === 1 ? (
        <div>
          <p className="text-sm font-medium">Posting to</p>
          <p className="mt-1">{options[0].label}</p>
          <input type="hidden" name="scope" value={options[0].value} />
        </div>
      ) : (
        <div className="space-y-1.5">
          <label htmlFor="scope" className="block text-sm font-medium">
            Posting to
          </label>
          <Select id="scope" name="scope" value={scope} onChange={(e) => setScope(e.target.value)}>
            {options.map((o) => (
              <option key={o.value} value={o.value}>
                {o.label}
              </option>
            ))}
          </Select>
        </div>
      )}

      {selected?.scope_type === "faculty" ? (
        <fieldset className="space-y-3">
          <legend className="text-sm font-medium">Who should see it?</legend>
          <div className="inline-flex rounded-full border border-hairline p-0.5">
            {(
              [
                { value: "all", label: "Whole faculty" },
                { value: "departments", label: "Choose departments" },
              ] as const
            ).map((o) => (
              <label
                key={o.value}
                className="cursor-pointer rounded-full px-3 py-1.5 text-sm text-muted has-[:checked]:bg-accent has-[:checked]:text-accent-contrast has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-accent"
              >
                <input
                  type="radio"
                  name="audience"
                  value={o.value}
                  checked={audience === o.value}
                  onChange={() => setAudience(o.value)}
                  className="sr-only"
                />
                {o.label}
              </label>
            ))}
          </div>

          {audience === "departments" ? (
            <ul className="space-y-1 rounded-lg border border-hairline bg-surface p-2">
              {choices.map((d) => (
                <li key={d.id}>
                  <label
                    className={cn(
                      "flex cursor-pointer items-center gap-3 rounded-md px-2 py-2 hover:bg-accent-tint",
                    )}
                  >
                    <input type="checkbox" name="department_ids" value={d.id} className="size-5 accent-[var(--accent)]" />
                    <span>{d.name}</span>
                  </label>
                </li>
              ))}
            </ul>
          ) : null}
        </fieldset>
      ) : null}
    </div>
  );
}
