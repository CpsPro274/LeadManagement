// CSR: Renders the client-side LeadForm for creating a new lead with validation and toast feedback.
import Link from "next/link";
import { LeadForm } from "@/components/leads/LeadForm";

export default function NewLeadPage() {
  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <div>
        <Link
          href="/leads"
          className="text-sm font-medium text-blue-600 hover:text-blue-700 focus:outline-none focus:underline"
        >
          ← Back to leads
        </Link>
        <h1 className="mt-2 text-2xl font-bold tracking-tight text-slate-900">
          Add New Lead
        </h1>
        <p className="mt-1 text-sm text-slate-600">
          Capture customer enquiry details and schedule an initial follow-up.
        </p>
      </div>

      <LeadForm mode="create" />
    </div>
  );
}
