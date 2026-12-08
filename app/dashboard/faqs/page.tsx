import type { Metadata } from "next";

export const metadata: Metadata = { title: "FAQs" };

export default function Page() {
  return (
    <div>
      <h1 className="text-2xl font-semibold">FAQs</h1>
      <div className="mt-5 rounded-lg border border-dashed border-hairline p-8 text-center">
        <p className="font-serif text-lg font-semibold">Being built</p>
        <p className="mt-1 text-muted">Searchable answers to common questions will live here, so you can often find what you need before asking a rep.</p>
      </div>
    </div>
  );
}
