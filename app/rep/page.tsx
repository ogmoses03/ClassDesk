import { redirect } from "next/navigation";

// The inbox is the first thing a rep sees.
export default function RepHomePage() {
  redirect("/rep/inbox");
}
