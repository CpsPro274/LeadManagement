// SSR: Server-side redirect from the root path to the main dashboard route.
import { redirect } from "next/navigation";

export default function HomePage() {
  redirect("/dashboard");
}
