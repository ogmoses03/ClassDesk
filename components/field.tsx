import { Input } from "@/components/ui/input";

interface FieldProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label: string;
  hint?: string;
  id: string;
}

// A label, an input and optional helper text, wired together for screen readers.
export function Field({ label, hint, id, ...inputProps }: FieldProps) {
  return (
    <div className="space-y-1.5">
      <label htmlFor={id} className="block text-sm font-medium">
        {label}
      </label>
      <Input id={id} name={id} aria-describedby={hint ? `${id}-hint` : undefined} {...inputProps} />
      {hint ? (
        <p id={`${id}-hint`} className="text-sm text-muted">
          {hint}
        </p>
      ) : null}
    </div>
  );
}
