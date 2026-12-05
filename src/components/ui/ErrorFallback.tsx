"use client";

import Link from "next/link";

interface ErrorFallbackProps {
  title?: string;
  description?: string;
  backHref?: string;
  backLabel?: string;
  onRetry: () => void;
}

export function ErrorFallback({
  title = "Something went wrong",
  description = "An unexpected error occurred while loading this view. Please try again.",
  backHref = "/dashboard",
  backLabel = "Go to dashboard",
  onRetry,
}: ErrorFallbackProps) {
  return (
    <div
      role="alert"
      className="mx-auto max-w-lg rounded-2xl border border-red-200 bg-white p-6 text-center shadow-xs sm:p-8"
    >
      <p className="text-xs font-semibold uppercase tracking-wider text-red-600">
        Error
      </p>
      <h1 className="mt-1 text-xl font-bold text-slate-900">{title}</h1>
      <p className="mt-2 text-sm text-slate-600">{description}</p>

      <div className="mt-6 flex flex-col justify-center gap-2.5 sm:flex-row">
        <button
          type="button"
          onClick={onRetry}
          className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-600 focus:ring-offset-2"
        >
          Try again
        </button>
        <Link
          href={backHref}
          className="rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 transition hover:bg-slate-50 focus:outline-none focus:ring-2 focus:ring-blue-600 focus:ring-offset-2"
        >
          {backLabel}
        </Link>
      </div>
    </div>
  );
}
