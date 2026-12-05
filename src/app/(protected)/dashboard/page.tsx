// SSR: Dynamically queries live PostgreSQL lead counts and upcoming follow-ups on the server per request.
import Link from "next/link";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { getDashboardStats, getUpcomingFollowUps } from "@/lib/dashboard/stats";

export const dynamic = "force-dynamic";

interface StatCardConfig {
  label: string;
  value: number;
  description: string;
  accentClass: string;
}

export default async function DashboardPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/login");
  }

  const [stats, upcomingFollowUps] = await Promise.all([
    getDashboardStats(supabase, user.id),
    getUpcomingFollowUps(supabase, user.id),
  ]);

  const cards: StatCardConfig[] = [
    {
      label: "Total Leads",
      value: stats.total,
      description: "All tracked enquiries",
      accentClass: "border-t-slate-800 text-slate-900",
    },
    {
      label: "New Leads",
      value: stats.new,
      description: "Awaiting first outreach",
      accentClass: "border-t-blue-600 text-blue-700",
    },
    {
      label: "Follow-up Leads",
      value: stats.followUp,
      description: "Scheduled for follow-up",
      accentClass: "border-t-amber-500 text-amber-700",
    },
    {
      label: "Converted Leads",
      value: stats.converted,
      description: "Closed-won opportunities",
      accentClass: "border-t-green-600 text-green-700",
    },
    {
      label: "Lost Leads",
      value: stats.lost,
      description: "Closed-lost enquiries",
      accentClass: "border-t-red-600 text-red-700",
    },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">
            Dashboard
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Real-time overview of your sales pipeline and upcoming follow-ups.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <Link
            href="/leads"
            className="rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 shadow-xs transition hover:bg-slate-50 focus:outline-none focus:ring-2 focus:ring-blue-600 focus:ring-offset-2"
          >
            View all leads
          </Link>
          <Link
            href="/leads/new"
            className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white shadow-xs transition hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-600 focus:ring-offset-2"
          >
            Add new lead
          </Link>
        </div>
      </div>

      <section aria-label="Lead statistics">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-5">
          {cards.map((card) => (
            <div
              key={card.label}
              className={`rounded-xl border border-slate-200 border-t-4 bg-white p-5 shadow-xs ${card.accentClass}`}
            >
              <p className="text-sm font-medium text-slate-600">{card.label}</p>
              <p className="mt-2 text-3xl font-bold tracking-tight">
                {card.value}
              </p>
              <p className="mt-1 text-xs text-slate-500">{card.description}</p>
            </div>
          ))}
        </div>
      </section>

      <section
        aria-labelledby="upcoming-followups-heading"
        className="rounded-xl border border-slate-200 bg-white shadow-xs"
      >
        <div className="flex items-center justify-between border-b border-slate-200 px-5 py-4">
          <div>
            <h2
              id="upcoming-followups-heading"
              className="text-base font-semibold text-slate-900"
            >
              Upcoming Follow-ups
            </h2>
            <p className="text-xs text-slate-500">
              Next 5 scheduled leads ordered by follow-up date
            </p>
          </div>
          <Link
            href="/leads?status=Follow-up"
            className="text-sm font-medium text-blue-600 hover:text-blue-700 focus:outline-none focus:underline"
          >
            Filter follow-ups
          </Link>
        </div>

        {upcomingFollowUps.length === 0 ? (
          <div className="px-5 py-8 text-center">
            <p className="text-sm text-slate-600">
              No upcoming follow-ups scheduled.
            </p>
            <p className="mt-1 text-xs text-slate-500">
              Set a follow-up date on any lead to see it here.
            </p>
          </div>
        ) : (
          <ul className="divide-y divide-slate-200">
            {upcomingFollowUps.map((lead) => (
              <li
                key={lead.id}
                className="flex flex-col gap-2 px-5 py-3.5 sm:flex-row sm:items-center sm:justify-between"
              >
                <div className="min-w-0">
                  <Link
                    href={`/leads/${lead.id}`}
                    className="truncate text-sm font-medium text-slate-900 hover:text-blue-600 focus:outline-none focus:underline"
                  >
                    {lead.full_name}
                  </Link>
                  <p className="truncate text-xs text-slate-500">
                    {lead.company_name ?? "Independent"} · {lead.status}
                  </p>
                </div>
                <span className="inline-flex w-fit items-center rounded-md bg-amber-50 px-2.5 py-1 text-xs font-medium text-amber-800 ring-1 ring-amber-600/20">
                  Follow-up: {lead.follow_up_date}
                </span>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
