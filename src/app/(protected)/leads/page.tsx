// CSR: Renders the interactive LeadsTableClient for URL-synced search, status filter, sorting, and pagination.
import { Suspense } from "react";
import Link from "next/link";
import { LeadsTableClient } from "@/components/leads/LeadsTableClient";

export default function LeadsPage() {
  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">
            Leads
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Search, filter, sort, and manage your sales enquiries.
          </p>
        </div>

        <Link
          href="/leads/new"
          className="inline-flex w-fit items-center justify-center rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white shadow-xs transition hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-600 focus:ring-offset-2"
        >
          Add new lead
        </Link>
      </div>

      <Suspense
        fallback={
          <div className="rounded-xl border border-slate-200 bg-white p-6 text-sm text-slate-500 shadow-xs">
            Loading leads...
          </div>
        }
      >
        <LeadsTableClient />
      </Suspense>
    </div>
  );
}
