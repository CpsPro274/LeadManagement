// SSR: Fetches the lead record on the server and renders read-only details with CSR delete confirmation.
import Link from "next/link";
import { DeleteLeadButton } from "@/components/leads/DeleteLeadButton";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { getOwnedLeadOrNotFound } from "@/lib/leads/queries";

export const dynamic = "force-dynamic";

interface LeadDetailPageProps {
  params: Promise<{ id: string }>;
}

function formatDateTime(isoString: string): string {
  const date = new Date(isoString);
  if (Number.isNaN(date.getTime())) {
    return isoString;
  }
  return new Intl.DateTimeFormat("en-US", {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(date);
}

export default async function LeadDetailPage({ params }: LeadDetailPageProps) {
  const { id } = await params;
  const lead = await getOwnedLeadOrNotFound(id);

  const detailItems = [
    { label: "Email", value: lead.email },
    { label: "Contact number", value: lead.contact_number },
    { label: "Company name", value: lead.company_name ?? "—" },
    { label: "Lead source", value: lead.lead_source ?? "—" },
    { label: "Follow-up date", value: lead.follow_up_date ?? "Not scheduled" },
    { label: "Created date", value: formatDateTime(lead.created_at) },
    { label: "Last updated", value: formatDateTime(lead.updated_at) },
  ];

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <Link
            href="/leads"
            className="text-sm font-medium text-blue-600 hover:text-blue-700 focus:outline-none focus:underline"
          >
            ← Back to leads
          </Link>
          <div className="mt-2 flex flex-wrap items-center gap-3">
            <h1 className="text-2xl font-bold tracking-tight text-slate-900">
              {lead.full_name}
            </h1>
            <StatusBadge status={lead.status} />
          </div>
          {lead.company_name ? (
            <p className="mt-1 text-sm text-slate-600">{lead.company_name}</p>
          ) : null}
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <Link
            href={`/leads/${lead.id}/edit`}
            className="inline-flex items-center justify-center rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white shadow-xs transition hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-600 focus:ring-offset-2"
          >
            Edit lead
          </Link>
          <DeleteLeadButton leadId={lead.id} leadName={lead.full_name} />
        </div>
      </div>

      <section className="rounded-xl border border-slate-200 bg-white p-6 shadow-xs">
        <dl className="grid grid-cols-1 gap-5 sm:grid-cols-2">
          {detailItems.map((item) => (
            <div key={item.label}>
              <dt className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                {item.label}
              </dt>
              <dd className="mt-1 text-sm font-medium text-slate-900">
                {item.value}
              </dd>
            </div>
          ))}
        </dl>

        <div className="mt-6 border-t border-slate-200 pt-5">
          <h2 className="text-xs font-semibold uppercase tracking-wider text-slate-500">
            Remarks
          </h2>
          <p className="mt-2 whitespace-pre-wrap text-sm text-slate-700">
            {lead.remarks ?? "No remarks recorded."}
          </p>
        </div>
      </section>
    </div>
  );
}
