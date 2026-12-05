// SSR: Verifies the authenticated session on the server before rendering the protected dashboard view.
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

export const dynamic = "force-dynamic";

export default async function DashboardPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/login");
  }

  return (
    <section className="rounded-xl border border-slate-200 bg-white p-6 shadow-xs">
      <h1 className="text-2xl font-bold tracking-tight text-slate-900">
        Dashboard
      </h1>
      <p className="mt-2 text-sm text-slate-600">
        Signed in as <span className="font-medium text-slate-900">{user.email}</span>.
      </p>
      <p className="mt-1 text-sm text-slate-500">
        Authentication and protected route middleware are active. Live lead
        statistics will be added in Phase 4.
      </p>
    </section>
  );
}
