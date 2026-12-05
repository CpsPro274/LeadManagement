import type { LeadStatus } from "@/types/lead";

const STATUS_STYLES: Record<LeadStatus, string> = {
  New: "bg-blue-50 text-blue-700 ring-blue-600/20",
  Contacted: "bg-indigo-50 text-indigo-700 ring-indigo-600/20",
  "Follow-up": "bg-amber-50 text-amber-800 ring-amber-600/20",
  Converted: "bg-green-50 text-green-700 ring-green-600/20",
  Lost: "bg-red-50 text-red-700 ring-red-600/20",
};

interface StatusBadgeProps {
  status: LeadStatus;
}

export function StatusBadge({ status }: StatusBadgeProps) {
  return (
    <span
      className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ring-1 ring-inset ${STATUS_STYLES[status]}`}
    >
      {status}
    </span>
  );
}
