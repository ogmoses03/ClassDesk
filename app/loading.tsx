// Shown the instant the app starts, while the signed-in page is being prepared.
// It is plain (no data), so it is sent to the phone immediately instead of a blank screen.
export default function Loading() {
  return (
    <div role="status" aria-label="Loading ClassDesk" className="flex min-h-dvh items-center justify-center bg-[#0d1d2b]">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src="/icons/logo-mark.png" alt="" width={72} height={72} className="size-[72px] animate-pulse rounded-2xl motion-reduce:animate-none" />
    </div>
  );
}
