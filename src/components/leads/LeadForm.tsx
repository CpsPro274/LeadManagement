"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useToast } from "@/components/ui/ToastProvider";
import { createLeadSchema } from "@/lib/validations/lead";
import type { ApiErrorBody, ApiSuccessBody } from "@/types/api";
import {
  LEAD_SOURCES,
  LEAD_STATUSES,
  type Lead,
  type LeadStatus,
} from "@/types/lead";

interface LeadFormProps {
  mode: "create" | "edit";
  initialLead?: Lead;
}

type LeadFieldName =
  | "full_name"
  | "email"
  | "contact_number"
  | "company_name"
  | "lead_source"
  | "status"
  | "follow_up_date"
  | "remarks";

type FieldErrors = Partial<Record<LeadFieldName, string>>;

function formatReadOnlyDateTime(isoString: string): string {
  const date = new Date(isoString);
  if (Number.isNaN(date.getTime())) {
    return isoString;
  }
  return new Intl.DateTimeFormat("en-US", {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(date);
}

export function LeadForm({ mode, initialLead }: LeadFormProps) {
  const router = useRouter();
  const { showToast } = useToast();

  const [fullName, setFullName] = useState(initialLead?.full_name ?? "");
  const [email, setEmail] = useState(initialLead?.email ?? "");
  const [contactNumber, setContactNumber] = useState(
    initialLead?.contact_number ?? ""
  );
  const [companyName, setCompanyName] = useState(
    initialLead?.company_name ?? ""
  );
  const [leadSource, setLeadSource] = useState(initialLead?.lead_source ?? "");
  const [status, setStatus] = useState<LeadStatus>(
    initialLead?.status ?? "New"
  );
  const [followUpDate, setFollowUpDate] = useState(
    initialLead?.follow_up_date ?? ""
  );
  const [remarks, setRemarks] = useState(initialLead?.remarks ?? "");

  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const hasCustomLeadSource =
    Boolean(leadSource) &&
    !(LEAD_SOURCES as readonly string[]).includes(leadSource);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setFormError(null);

    const parsed = createLeadSchema.safeParse({
      full_name: fullName,
      email,
      contact_number: contactNumber,
      company_name: companyName,
      lead_source: leadSource,
      status,
      follow_up_date: followUpDate,
      remarks,
    });

    if (!parsed.success) {
      const nextErrors: FieldErrors = {};
      for (const issue of parsed.error.issues) {
        const key = issue.path[0];
        if (typeof key === "string" && !(key in nextErrors)) {
          nextErrors[key as LeadFieldName] = issue.message;
        }
      }
      setFieldErrors(nextErrors);
      setFormError("Please fix the highlighted fields below.");
      return;
    }

    setFieldErrors({});
    setIsSubmitting(true);

    try {
      const isEdit = mode === "edit" && initialLead;
      const endpoint = isEdit ? `/api/leads/${initialLead.id}` : "/api/leads";
      const method = isEdit ? "PATCH" : "POST";

      const response = await fetch(endpoint, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(parsed.data),
      });

      const payload = (await response.json().catch(() => null)) as
        | ApiSuccessBody<Lead>
        | ApiErrorBody
        | null;

      if (!response.ok) {
        const errPayload = payload as ApiErrorBody | null;
        if (errPayload?.error?.details && Array.isArray(errPayload.error.details)) {
          const apiFieldErrors: FieldErrors = {};
          for (const detail of errPayload.error.details) {
            if (detail.field && !(detail.field in apiFieldErrors)) {
              apiFieldErrors[detail.field as LeadFieldName] = detail.message;
            }
          }
          setFieldErrors(apiFieldErrors);
        }

        const message =
          errPayload?.error?.message ?? "Unable to save lead. Please try again.";
        setFormError(message);
        showToast({
          type: "error",
          title: isEdit ? "Failed to update lead" : "Failed to create lead",
          message,
        });
        return;
      }

      const savedLead = (payload as ApiSuccessBody<Lead>).data;
      showToast({
        type: "success",
        title: isEdit ? "Lead updated" : "Lead created",
        message: `${savedLead.full_name} has been saved.`,
      });

      router.push(`/leads/${savedLead.id}`);
      router.refresh();
    } catch {
      const fallback = "Network error while saving lead. Please try again.";
      setFormError(fallback);
      showToast({
        type: "error",
        title: "Save failed",
        message: fallback,
      });
    } finally {
      setIsSubmitting(false);
    }
  }

  const cancelHref =
    mode === "edit" && initialLead ? `/leads/${initialLead.id}` : "/leads";

  return (
    <form
      onSubmit={handleSubmit}
      noValidate
      className="space-y-6 rounded-xl border border-slate-200 bg-white p-6 shadow-xs"
    >
      {formError ? (
        <div
          role="alert"
          className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
        >
          {formError}
        </div>
      ) : null}

      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
        <div>
          <label
            htmlFor="lead-full-name"
            className="block text-sm font-medium text-slate-700"
          >
            Full name <span className="text-red-600">*</span>
          </label>
          <input
            id="lead-full-name"
            name="full_name"
            type="text"
            required
            value={fullName}
            onChange={(e) => setFullName(e.target.value)}
            aria-invalid={Boolean(fieldErrors.full_name)}
            aria-describedby={
              fieldErrors.full_name ? "lead-full-name-error" : undefined
            }
            placeholder="Aarav Sharma"
            className="mt-1.5 block w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-sm text-slate-900 placeholder-slate-400 shadow-xs transition focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600/20"
          />
          {fieldErrors.full_name ? (
            <p id="lead-full-name-error" className="mt-1.5 text-xs text-red-600">
              {fieldErrors.full_name}
            </p>
          ) : null}
        </div>

        <div>
          <label
            htmlFor="lead-email"
            className="block text-sm font-medium text-slate-700"
          >
            Email address <span className="text-red-600">*</span>
          </label>
          <input
            id="lead-email"
            name="email"
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            aria-invalid={Boolean(fieldErrors.email)}
            aria-describedby={fieldErrors.email ? "lead-email-error" : undefined}
            placeholder="aarav@company.com"
            className="mt-1.5 block w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-sm text-slate-900 placeholder-slate-400 shadow-xs transition focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600/20"
          />
          {fieldErrors.email ? (
            <p id="lead-email-error" className="mt-1.5 text-xs text-red-600">
              {fieldErrors.email}
            </p>
          ) : null}
        </div>

        <div>
          <label
            htmlFor="lead-contact-number"
            className="block text-sm font-medium text-slate-700"
          >
            Contact number <span className="text-red-600">*</span>
          </label>
          <input
            id="lead-contact-number"
            name="contact_number"
            type="tel"
            required
            value={contactNumber}
            onChange={(e) => setContactNumber(e.target.value)}
            aria-invalid={Boolean(fieldErrors.contact_number)}
            aria-describedby={
              fieldErrors.contact_number ? "lead-contact-number-error" : undefined
            }
            placeholder="+1 415 555 0192"
            className="mt-1.5 block w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-sm text-slate-900 placeholder-slate-400 shadow-xs transition focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600/20"
          />
          {fieldErrors.contact_number ? (
            <p
              id="lead-contact-number-error"
              className="mt-1.5 text-xs text-red-600"
            >
              {fieldErrors.contact_number}
            </p>
          ) : null}
        </div>

        <div>
          <label
            htmlFor="lead-company-name"
            className="block text-sm font-medium text-slate-700"
          >
            Company name
          </label>
          <input
            id="lead-company-name"
            name="company_name"
            type="text"
            value={companyName}
            onChange={(e) => setCompanyName(e.target.value)}
            aria-invalid={Boolean(fieldErrors.company_name)}
            aria-describedby={
              fieldErrors.company_name ? "lead-company-name-error" : undefined
            }
            placeholder="Acme Corporation"
            className="mt-1.5 block w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-sm text-slate-900 placeholder-slate-400 shadow-xs transition focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600/20"
          />
          {fieldErrors.company_name ? (
            <p
              id="lead-company-name-error"
              className="mt-1.5 text-xs text-red-600"
            >
              {fieldErrors.company_name}
            </p>
          ) : null}
        </div>

        <div>
          <label
            htmlFor="lead-source"
            className="block text-sm font-medium text-slate-700"
          >
            Lead source
          </label>
          <select
            id="lead-source"
            name="lead_source"
            value={leadSource}
            onChange={(e) => setLeadSource(e.target.value)}
            aria-invalid={Boolean(fieldErrors.lead_source)}
            aria-describedby={
              fieldErrors.lead_source ? "lead-source-error" : undefined
            }
            className="mt-1.5 block w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 shadow-xs transition focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600/20"
          >
            <option value="">Select source (optional)</option>
            {hasCustomLeadSource ? (
              <option value={leadSource}>{leadSource}</option>
            ) : null}
            {LEAD_SOURCES.map((source) => (
              <option key={source} value={source}>
                {source}
              </option>
            ))}
          </select>
          {fieldErrors.lead_source ? (
            <p id="lead-source-error" className="mt-1.5 text-xs text-red-600">
              {fieldErrors.lead_source}
            </p>
          ) : null}
        </div>

        <div>
          <label
            htmlFor="lead-status"
            className="block text-sm font-medium text-slate-700"
          >
            Status
          </label>
          <select
            id="lead-status"
            name="status"
            value={status}
            onChange={(e) => setStatus(e.target.value as LeadStatus)}
            aria-invalid={Boolean(fieldErrors.status)}
            aria-describedby={fieldErrors.status ? "lead-status-error" : undefined}
            className="mt-1.5 block w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 shadow-xs transition focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600/20"
          >
            {LEAD_STATUSES.map((item) => (
              <option key={item} value={item}>
                {item}
              </option>
            ))}
          </select>
          {fieldErrors.status ? (
            <p id="lead-status-error" className="mt-1.5 text-xs text-red-600">
              {fieldErrors.status}
            </p>
          ) : null}
        </div>

        <div>
          <label
            htmlFor="lead-follow-up-date"
            className="block text-sm font-medium text-slate-700"
          >
            Follow-up date
          </label>
          <input
            id="lead-follow-up-date"
            name="follow_up_date"
            type="date"
            value={followUpDate}
            onChange={(e) => setFollowUpDate(e.target.value)}
            aria-invalid={Boolean(fieldErrors.follow_up_date)}
            aria-describedby={
              fieldErrors.follow_up_date ? "lead-follow-up-date-error" : undefined
            }
            className="mt-1.5 block w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-sm text-slate-900 shadow-xs transition focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600/20"
          />
          {fieldErrors.follow_up_date ? (
            <p
              id="lead-follow-up-date-error"
              className="mt-1.5 text-xs text-red-600"
            >
              {fieldErrors.follow_up_date}
            </p>
          ) : null}
        </div>

        {mode === "edit" && initialLead ? (
          <div>
            <label
              htmlFor="lead-created-at"
              className="block text-sm font-medium text-slate-700"
            >
              Created date (read-only)
            </label>
            <input
              id="lead-created-at"
              type="text"
              readOnly
              value={formatReadOnlyDateTime(initialLead.created_at)}
              className="mt-1.5 block w-full cursor-not-allowed rounded-lg border border-slate-200 bg-slate-50 px-3.5 py-2 text-sm text-slate-600"
            />
          </div>
        ) : null}
      </div>

      <div>
        <label
          htmlFor="lead-remarks"
          className="block text-sm font-medium text-slate-700"
        >
          Remarks
        </label>
        <textarea
          id="lead-remarks"
          name="remarks"
          rows={4}
          value={remarks}
          onChange={(e) => setRemarks(e.target.value)}
          aria-invalid={Boolean(fieldErrors.remarks)}
          aria-describedby={fieldErrors.remarks ? "lead-remarks-error" : undefined}
          placeholder="Notes from discovery call, pricing requirements, or next steps..."
          className="mt-1.5 block w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-sm text-slate-900 placeholder-slate-400 shadow-xs transition focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600/20"
        />
        {fieldErrors.remarks ? (
          <p id="lead-remarks-error" className="mt-1.5 text-xs text-red-600">
            {fieldErrors.remarks}
          </p>
        ) : null}
      </div>

      <div className="flex flex-col-reverse gap-3 border-t border-slate-200 pt-5 sm:flex-row sm:justify-end">
        <Link
          href={cancelHref}
          className="inline-flex items-center justify-center rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 transition hover:bg-slate-50 focus:outline-none focus:ring-2 focus:ring-blue-600 focus:ring-offset-2"
        >
          Cancel
        </Link>
        <button
          type="submit"
          disabled={isSubmitting}
          className="inline-flex items-center justify-center rounded-lg bg-blue-600 px-5 py-2 text-sm font-semibold text-white shadow-xs transition hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-600 focus:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {isSubmitting
            ? mode === "edit"
              ? "Saving changes..."
              : "Creating lead..."
            : mode === "edit"
              ? "Save changes"
              : "Create lead"}
        </button>
      </div>
    </form>
  );
}
