// SSR + CSR: Loads the initial lead record on the server and renders the client-side LeadForm for editing.
import Link from "next/link";
import { LeadForm } from "@/components/leads/LeadForm";
import { getOwnedLeadOrNotFound } from "@/lib/leads/queries";

export const dynamic = "force-dynamic";

interface EditLeadPageProps {
  params: Promise<{ id: string }>;
}

export default async function EditLeadPage({ params }: EditLeadPageProps) {
  const { id } = await params;
  const lead = await getOwnedLeadOrNotFound(id);

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <div>
        <Link
          href={`/leads/${lead.id}`}
          className="text-sm font-medium text-blue-600 hover:text-blue-700 focus:outline-none focus:underline"
        >
          ← Back to lead details
        </Link>
        <h1 className="mt-2 text-2xl font-bold tracking-tight text-slate-900">
          Edit Lead
        </h1>
        <p className="mt-1 text-sm text-slate-600">
          Update contact details, pipeline status, or follow-up schedule for{" "}
          <span className="font-medium text-slate-900">{lead.full_name}</span>.
        </p>
      </div>

      <LeadForm mode="edit" initialLead={lead} />
    </div>
  );
}
