import { Wordmark } from "@/components/wordmark";

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <main className="mx-auto flex min-h-dvh w-full max-w-sm flex-col px-5 py-8">
      <Wordmark />
      <div className="flex flex-1 flex-col justify-center py-10">{children}</div>
    </main>
  );
}
