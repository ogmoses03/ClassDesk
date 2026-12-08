import type { Metadata } from "next";

export const metadata: Metadata = { title: "Ask a rep" };

export default function Page() {
  return (
    <div>
      <h1 className="text-2xl font-semibold">Ask a rep</h1>
      <div className="mt-5 rounded-lg border border-dashed border-hairline p-8 text-center">
        <p className="font-serif text-lg font-semibold">Being built</p>
        <p className="mt-1 text-muted">A structured form for questions to your class or faculty rep, with a list of your past questions, is coming next.</p>
      </div>
    </div>
  );
}
