export const LEAD_STATUSES = [
  "New",
  "Contacted",
  "Follow-up",
  "Converted",
  "Lost",
] as const;

export type LeadStatus = (typeof LEAD_STATUSES)[number];

export const LEAD_SOURCES = [
  "Website",
  "Referral",
  "LinkedIn",
  "Cold Call",
  "Event",
  "Other",
] as const;

export type LeadSource = (typeof LEAD_SOURCES)[number];

export interface Lead {
  id: string;
  user_id: string;
  full_name: string;
  email: string;
  contact_number: string;
  company_name: string | null;
  lead_source: string | null;
  status: LeadStatus;
  follow_up_date: string | null;
  remarks: string | null;
  created_at: string;
  updated_at: string;
}

export type SortDirection = "asc" | "desc";

export interface LeadQueryParams {
  search?: string;
  status?: LeadStatus | "All";
  sort?: SortDirection;
  page?: number;
  pageSize?: number;
}
