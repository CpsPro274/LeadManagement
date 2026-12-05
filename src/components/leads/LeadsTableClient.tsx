"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { DeleteLeadButton } from "@/components/leads/DeleteLeadButton";
import { StatusBadge } from "@/components/ui/StatusBadge";
import type { ApiErrorBody, PaginatedLeadsResponse } from "@/types/api";
import {
  LEAD_STATUSES,
  type Lead,
  type LeadStatus,
  type SortDirection,
} from "@/types/lead";

const PAGE_SIZE = 10;
const SEARCH_DEBOUNCE_MS = 400;

function parseStatusParam(raw: string | null): LeadStatus | "All" {
  if (raw && (LEAD_STATUSES as readonly string[]).includes(raw)) {
    return raw as LeadStatus;
  }
  return "All";
}

function parseSortParam(raw: string | null): SortDirection {
  return raw === "asc" ? "asc" : "desc";
}

function parsePageParam(raw: string | null): number {
  const parsed = Number.parseInt(raw ?? "", 10);
  return Number.isFinite(parsed) && parsed >= 1 ? parsed : 1;
}

function formatDate(isoString: string): string {
  const date = new Date(isoString);
  if (Number.isNaN(date.getTime())) {
    return isoString;
  }
  return new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  }).format(date);
}

function getVisiblePages(currentPage: number, totalPages: number): (number | "ellipsis")[] {
  if (totalPages <= 7) {
    return Array.from({ length: totalPages }, (_, index) => index + 1);
  }

  const pages: (number | "ellipsis")[] = [1];
  const start = Math.max(2, currentPage - 1);
  const end = Math.min(totalPages - 1, currentPage + 1);

  if (start > 2) {
    pages.push("ellipsis");
  }

  for (let page = start; page <= end; page += 1) {
    pages.push(page);
  }

  if (end < totalPages - 1) {
    pages.push("ellipsis");
  }

  pages.push(totalPages);
  return pages;
}

export function LeadsTableClient() {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const urlSearch = searchParams.get("search") ?? "";
  const urlStatus = parseStatusParam(searchParams.get("status"));
  const urlSort = parseSortParam(searchParams.get("sort"));
  const urlPage = parsePageParam(searchParams.get("page"));

  const [searchInput, setSearchInput] = useState(urlSearch);
  const prevUrlSearchRef = useRef(urlSearch);

  const [leads, setLeads] = useState<Lead[]>([]);
  const [total, setTotal] = useState(0);
  const [totalPages, setTotalPages] = useState(0);
  const [isLoading, setIsLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [reloadNonce, setReloadNonce] = useState(0);

  const updateUrlParams = useCallback(
    (updates: {
      search?: string;
      status?: LeadStatus | "All";
      sort?: SortDirection;
      page?: number;
    }) => {
      const next = new URLSearchParams();
      const nextSearch = (updates.search ?? urlSearch).trim();
      const nextStatus = updates.status ?? urlStatus;
      const nextSort = updates.sort ?? urlSort;
      const nextPage = updates.page ?? urlPage;

      if (nextSearch) {
        next.set("search", nextSearch);
      }
      if (nextStatus !== "All") {
        next.set("status", nextStatus);
      }
      if (nextSort !== "desc") {
        next.set("sort", nextSort);
      }
      if (nextPage > 1) {
        next.set("page", String(nextPage));
      }

      const queryString = next.toString();
      const target = queryString ? `${pathname}?${queryString}` : pathname;
      router.replace(target, { scroll: false });
    },
    [pathname, router, urlPage, urlSearch, urlSort, urlStatus]
  );

  // Sync input if the URL search query changes externally (e.g., browser navigation or reset).
  useEffect(() => {
    if (prevUrlSearchRef.current !== urlSearch) {
      prevUrlSearchRef.current = urlSearch;
      setSearchInput(urlSearch);
    }
  }, [urlSearch]);

  // Debounce search input updates to the URL (~400ms).
  useEffect(() => {
    const trimmedInput = searchInput.trim();
    if (trimmedInput === urlSearch) {
      return;
    }

    const timerId = window.setTimeout(() => {
      prevUrlSearchRef.current = trimmedInput;
      updateUrlParams({ search: trimmedInput, page: 1 });
    }, SEARCH_DEBOUNCE_MS);

    return () => window.clearTimeout(timerId);
  }, [searchInput, updateUrlParams, urlSearch]);

  // Fetch leads server-side whenever URL query params change.
  useEffect(() => {
    const controller = new AbortController();

    async function loadLeads() {
      setIsLoading(true);
      setErrorMessage(null);

      try {
        const params = new URLSearchParams();
        if (urlSearch) {
          params.set("search", urlSearch);
        }
        if (urlStatus !== "All") {
          params.set("status", urlStatus);
        }
        params.set("sort", urlSort);
        params.set("page", String(urlPage));
        params.set("pageSize", String(PAGE_SIZE));

        const response = await fetch(`/api/leads?${params.toString()}`, {
          method: "GET",
          signal: controller.signal,
          cache: "no-store",
        });

        if (!response.ok) {
          const errJson = (await response.json().catch(() => null)) as ApiErrorBody | null;
          throw new Error(errJson?.error?.message ?? "Failed to fetch leads.");
        }

        const payload = (await response.json()) as PaginatedLeadsResponse;
        setLeads(payload.data);
        setTotal(payload.total);
        setTotalPages(payload.totalPages);
      } catch (err) {
        if (err instanceof DOMException && err.name === "AbortError") {
          return;
        }
        setErrorMessage(
          err instanceof Error ? err.message : "Unable to load leads."
        );
      } finally {
        if (!controller.signal.aborted) {
          setIsLoading(false);
        }
      }
    }

    loadLeads();
    return () => controller.abort();
  }, [reloadNonce, urlPage, urlSearch, urlSort, urlStatus]);

  const hasActiveFilters = Boolean(urlSearch) || urlStatus !== "All";
  const visiblePages = useMemo(
    () => getVisiblePages(urlPage, totalPages),
    [totalPages, urlPage]
  );

  const rangeStart = total === 0 ? 0 : (urlPage - 1) * PAGE_SIZE + 1;
  const rangeEnd = total === 0 ? 0 : Math.min(urlPage * PAGE_SIZE, total);

  function handleClearFilters() {
    setSearchInput("");
    prevUrlSearchRef.current = "";
    updateUrlParams({ search: "", status: "All", sort: "desc", page: 1 });
  }

  return (
    <div className="space-y-4">
      <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-xs">
        <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
          <div className="flex flex-1 flex-col gap-3 sm:flex-row sm:items-center">
            <div className="relative flex-1 sm:max-w-sm">
              <label htmlFor="leads-search" className="sr-only">
                Search leads by name, email, or contact number
              </label>
              <input
                id="leads-search"
                type="search"
                value={searchInput}
                onChange={(e) => setSearchInput(e.target.value)}
                placeholder="Search name, email, or phone..."
                className="block w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-sm text-slate-900 placeholder-slate-400 shadow-xs transition focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600/20"
              />
            </div>

            <div className="sm:w-48">
              <label htmlFor="leads-status-filter" className="sr-only">
                Filter by status
              </label>
              <select
                id="leads-status-filter"
                value={urlStatus}
                onChange={(e) =>
                  updateUrlParams({
                    status: parseStatusParam(e.target.value),
                    page: 1,
                  })
                }
                className="block w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 shadow-xs transition focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600/20"
              >
                <option value="All">All statuses</option>
                {LEAD_STATUSES.map((status) => (
                  <option key={status} value={status}>
                    {status}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={() =>
                updateUrlParams({
                  sort: urlSort === "desc" ? "asc" : "desc",
                  page: 1,
                })
              }
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm font-medium text-slate-700 shadow-xs transition hover:bg-slate-50 focus:outline-none focus:ring-2 focus:ring-blue-600 focus:ring-offset-2"
            >
              <span>Created:</span>
              <span className="font-semibold text-slate-900">
                {urlSort === "desc" ? "Newest first" : "Oldest first"}
              </span>
            </button>

            {hasActiveFilters ? (
              <button
                type="button"
                onClick={handleClearFilters}
                className="rounded-lg px-3 py-2 text-sm font-medium text-slate-600 transition hover:bg-slate-100 hover:text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-600 focus:ring-offset-2"
              >
                Clear filters
              </button>
            ) : null}
          </div>
        </div>
      </div>

      {errorMessage ? (
        <div
          role="alert"
          className="flex flex-col items-start justify-between gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700 sm:flex-row sm:items-center"
        >
          <span>{errorMessage}</span>
          <button
            type="button"
            onClick={() => setReloadNonce((n) => n + 1)}
            className="rounded-lg border border-red-300 bg-white px-3 py-1.5 text-xs font-semibold text-red-700 transition hover:bg-red-100 focus:outline-none focus:ring-2 focus:ring-red-600"
          >
            Retry
          </button>
        </div>
      ) : null}

      <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-xs">
        {isLoading ? (
          <div className="divide-y divide-slate-200" aria-busy="true" aria-label="Loading leads">
            {Array.from({ length: 5 }, (_, index) => (
              <div key={index} className="flex items-center justify-between gap-4 p-4">
                <div className="space-y-2">
                  <div className="h-4 w-40 animate-pulse rounded bg-slate-200" />
                  <div className="h-3 w-56 animate-pulse rounded bg-slate-100" />
                </div>
                <div className="h-6 w-20 animate-pulse rounded-full bg-slate-200" />
              </div>
            ))}
          </div>
        ) : leads.length === 0 ? (
          <div className="px-6 py-12 text-center">
            <h2 className="text-base font-semibold text-slate-900">
              {hasActiveFilters ? "No matching leads found" : "No leads yet"}
            </h2>
            <p className="mt-1 text-sm text-slate-500">
              {hasActiveFilters
                ? "Try adjusting your search query or status filter."
                : "Get started by adding your first customer enquiry."}
            </p>
            <div className="mt-4 flex justify-center gap-3">
              {hasActiveFilters ? (
                <button
                  type="button"
                  onClick={handleClearFilters}
                  className="rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 focus:outline-none focus:ring-2 focus:ring-blue-600 focus:ring-offset-2"
                >
                  Reset filters
                </button>
              ) : (
                <Link
                  href="/leads/new"
                  className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-600 focus:ring-offset-2"
                >
                  Add new lead
                </Link>
              )}
            </div>
          </div>
        ) : (
          <>
            {/* Desktop Table */}
            <div className="hidden overflow-x-auto md:block">
              <table className="min-w-full divide-y divide-slate-200 text-left text-sm">
                <thead className="bg-slate-50 text-xs font-semibold uppercase tracking-wider text-slate-600">
                  <tr>
                    <th scope="col" className="px-5 py-3.5">
                      Lead
                    </th>
                    <th scope="col" className="px-5 py-3.5">
                      Contact
                    </th>
                    <th scope="col" className="px-5 py-3.5">
                      Source
                    </th>
                    <th scope="col" className="px-5 py-3.5">
                      Status
                    </th>
                    <th scope="col" className="px-5 py-3.5">
                      Follow-up
                    </th>
                    <th scope="col" className="px-5 py-3.5">
                      Created
                    </th>
                    <th scope="col" className="px-5 py-3.5 text-right">
                      Actions
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200 bg-white">
                  {leads.map((lead) => (
                    <tr key={lead.id} className="transition hover:bg-slate-50/80">
                      <td className="px-5 py-4">
                        <Link
                          href={`/leads/${lead.id}`}
                          className="font-medium text-slate-900 hover:text-blue-600 focus:outline-none focus:underline"
                        >
                          {lead.full_name}
                        </Link>
                        {lead.company_name ? (
                          <p className="text-xs text-slate-500">{lead.company_name}</p>
                        ) : null}
                      </td>
                      <td className="px-5 py-4">
                        <p className="text-slate-900">{lead.email}</p>
                        <p className="text-xs text-slate-500">{lead.contact_number}</p>
                      </td>
                      <td className="px-5 py-4 text-slate-600">
                        {lead.lead_source ?? "—"}
                      </td>
                      <td className="px-5 py-4">
                        <StatusBadge status={lead.status} />
                      </td>
                      <td className="px-5 py-4 text-slate-600">
                        {lead.follow_up_date ?? "—"}
                      </td>
                      <td className="px-5 py-4 text-slate-600">
                        {formatDate(lead.created_at)}
                      </td>
                      <td className="px-5 py-4 text-right">
                        <div className="inline-flex items-center gap-3">
                          <Link
                            href={`/leads/${lead.id}`}
                            className="font-medium text-blue-600 hover:text-blue-700 focus:outline-none focus:underline"
                          >
                            View
                          </Link>
                          <Link
                            href={`/leads/${lead.id}/edit`}
                            className="font-medium text-slate-600 hover:text-slate-900 focus:outline-none focus:underline"
                          >
                            Edit
                          </Link>
                          <DeleteLeadButton
                            leadId={lead.id}
                            leadName={lead.full_name}
                            variant="link"
                            onDeleted={() => {
                              if (leads.length === 1 && urlPage > 1) {
                                updateUrlParams({ page: urlPage - 1 });
                              } else {
                                setReloadNonce((n) => n + 1);
                              }
                            }}
                          />
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Mobile Card List (375px-friendly) */}
            <ul className="divide-y divide-slate-200 md:hidden">
              {leads.map((lead) => (
                <li key={lead.id} className="space-y-3 p-4">
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <Link
                        href={`/leads/${lead.id}`}
                        className="block truncate text-sm font-semibold text-slate-900 hover:text-blue-600 focus:outline-none focus:underline"
                      >
                        {lead.full_name}
                      </Link>
                      {lead.company_name ? (
                        <p className="truncate text-xs text-slate-500">
                          {lead.company_name}
                        </p>
                      ) : null}
                    </div>
                    <StatusBadge status={lead.status} />
                  </div>

                  <div className="space-y-1 text-xs text-slate-600">
                    <p className="truncate">{lead.email}</p>
                    <p>{lead.contact_number}</p>
                    <p>
                      Created {formatDate(lead.created_at)}
                      {lead.follow_up_date
                        ? ` · Follow-up ${lead.follow_up_date}`
                        : ""}
                    </p>
                  </div>

                  <div className="flex items-center gap-4 pt-1 text-xs font-medium">
                    <Link
                      href={`/leads/${lead.id}`}
                      className="text-blue-600 hover:text-blue-700 focus:outline-none focus:underline"
                    >
                      View details
                    </Link>
                    <Link
                      href={`/leads/${lead.id}/edit`}
                      className="text-slate-700 hover:text-slate-900 focus:outline-none focus:underline"
                    >
                      Edit
                    </Link>
                    <DeleteLeadButton
                      leadId={lead.id}
                      leadName={lead.full_name}
                      variant="link"
                      onDeleted={() => {
                        if (leads.length === 1 && urlPage > 1) {
                          updateUrlParams({ page: urlPage - 1 });
                        } else {
                          setReloadNonce((n) => n + 1);
                        }
                      }}
                    />
                  </div>
                </li>
              ))}
            </ul>
          </>
        )}
      </div>

      {/* Pagination */}
      {!isLoading && total > 0 ? (
        <div className="flex flex-col items-center justify-between gap-3 rounded-xl border border-slate-200 bg-white px-4 py-3 shadow-xs sm:flex-row">
          <p className="text-sm text-slate-600">
            Showing <span className="font-medium text-slate-900">{rangeStart}</span>–
            <span className="font-medium text-slate-900">{rangeEnd}</span> of{" "}
            <span className="font-medium text-slate-900">{total}</span> leads
          </p>

          <nav aria-label="Pagination" className="flex flex-wrap items-center gap-1.5">
            <button
              type="button"
              disabled={urlPage <= 1}
              onClick={() => updateUrlParams({ page: urlPage - 1 })}
              className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-sm font-medium text-slate-700 transition hover:bg-slate-50 focus:outline-none focus:ring-2 focus:ring-blue-600 disabled:cursor-not-allowed disabled:opacity-50"
            >
              Previous
            </button>

            {visiblePages.map((item, idx) =>
              item === "ellipsis" ? (
                <span
                  key={`ellipsis-${idx}`}
                  className="px-2 text-sm text-slate-400"
                >
                  …
                </span>
              ) : (
                <button
                  key={item}
                  type="button"
                  onClick={() => updateUrlParams({ page: item })}
                  aria-current={item === urlPage ? "page" : undefined}
                  className={`min-w-9 rounded-lg px-3 py-1.5 text-sm font-medium transition focus:outline-none focus:ring-2 focus:ring-blue-600 ${
                    item === urlPage
                      ? "bg-blue-600 text-white"
                      : "border border-slate-300 bg-white text-slate-700 hover:bg-slate-50"
                  }`}
                >
                  {item}
                </button>
              )
            )}

            <button
              type="button"
              disabled={totalPages === 0 || urlPage >= totalPages}
              onClick={() => updateUrlParams({ page: urlPage + 1 })}
              className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-sm font-medium text-slate-700 transition hover:bg-slate-50 focus:outline-none focus:ring-2 focus:ring-blue-600 disabled:cursor-not-allowed disabled:opacity-50"
            >
              Next
            </button>
          </nav>
        </div>
      ) : null}
    </div>
  );
}
