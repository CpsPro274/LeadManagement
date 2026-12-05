import type { Lead } from "@/types/lead";

export interface ApiErrorDetail {
  field?: string;
  message: string;
}

export interface ApiErrorBody {
  error: {
    message: string;
    details?: ApiErrorDetail[] | Record<string, string[]>;
  };
}

export interface ApiSuccessBody<T> {
  data: T;
}

export interface PaginatedLeadsResponse {
  data: Lead[];
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
}

export interface DashboardStats {
  total: number;
  new: number;
  followUp: number;
  converted: number;
  lost: number;
}
