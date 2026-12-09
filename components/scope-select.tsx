import { Select } from "@/components/ui/select";
import type { ScopeOption } from "@/lib/rep";

// Where a post goes. Reps with only one choice just see it as text.
export function ScopeSelect({ options }: { options: ScopeOption[] }) {
  if (options.length === 1) {
    return (
      <div>
        <p className="text-sm font-medium">Posting to</p>
        <p className="mt-1">{options[0].label}</p>
        <input type="hidden" name="scope" value={options[0].value} />
      </div>
    );
  }
  return (
    <div className="space-y-1.5">
      <label htmlFor="scope" className="block text-sm font-medium">
        Posting to
      </label>
      <Select id="scope" name="scope" defaultValue={options[0]?.value}>
        {options.map((o) => (
          <option key={o.value} value={o.value}>
            {o.label}
          </option>
        ))}
      </Select>
    </div>
  );
}
