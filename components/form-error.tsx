export function FormError({ message }: { message?: string }) {
  if (!message) return null;
  return (
    <p role="alert" className="rounded-md border border-urgent/40 bg-urgent/5 px-3 py-2 text-sm text-urgent">
      {message}
    </p>
  );
}
