import { ListSkeleton } from "@/components/skeleton";
export default function Loading() {
  return <div className="mx-auto w-full max-w-sm px-5 py-10"><ListSkeleton chips={false} cards={2} /></div>;
}
