export default function LeadsLoading() {
  return (
    <div className="space-y-6" aria-busy="true" aria-label="Loading leads">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="space-y-2">
          <div className="h-7 w-28 animate-pulse rounded-md bg-slate-200" />
          <div className="h-4 w-64 max-w-full animate-pulse rounded-md bg-slate-100" />
        </div>
        <div className="h-9 w-32 animate-pulse rounded-lg bg-slate-200" />
      </div>

      <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-xs">
        <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
          <div className="flex flex-1 flex-col gap-3 sm:flex-row">
            <div className="h-9 w-full max-w-sm animate-pulse rounded-lg bg-slate-200" />
            <div className="h-9 w-full animate-pulse rounded-lg bg-slate-200 sm:w-48" />
          </div>
          <div className="h-9 w-40 animate-pulse rounded-lg bg-slate-200" />
        </div>
      </div>

      <div className="divide-y divide-slate-200 rounded-xl border border-slate-200 bg-white shadow-xs">
        {Array.from({ length: 6 }, (_, index) => (
          <div key={index} className="flex items-center justify-between gap-4 p-4">
            <div className="space-y-2">
              <div className="h-4 w-44 animate-pulse rounded bg-slate-200" />
              <div className="h-3 w-56 animate-pulse rounded bg-slate-100" />
            </div>
            <div className="h-6 w-20 animate-pulse rounded-full bg-slate-200" />
          </div>
        ))}
      </div>
    </div>
  );
}
