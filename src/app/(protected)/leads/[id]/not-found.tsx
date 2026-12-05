import Link from "next/link";

export default function LeadNotFound() {
  return (
    <div className="mx-auto max-w-lg py-10">
      <div className="rounded-2xl border border-slate-200 bg-white p-6 text-center shadow-xs sm:p-8">
        <p className="text-xs font-semibold uppercase tracking-wider text-blue-600">
          Not found
        </p>
        <h1 className="mt-1 text-xl font-bold text-slate-900">
          Lead not found
        </h1>
        <p className="mt-2 text-sm text-slate-600">
          This lead does not exist or you do not have permission to view it.
        </p>
        <div className="mt-6 flex flex-col justify-center gap-2.5 sm:flex-row">
          <Link
            href="/leads"
            className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-600 focus:ring-offset-2"
          >
            Back to leads
          </Link>
          <Link
            href="/leads/new"
            className="rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 transition hover:bg-slate-50 focus:outline-none focus:ring-2 focus:ring-blue-600 focus:ring-offset-2"
          >
            Add new lead
          </Link>
        </div>
      </div>
    </div>
  );
}
