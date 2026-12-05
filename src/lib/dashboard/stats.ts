import type { SupabaseClient } from "@supabase/supabase-js";
import type { DashboardStats } from "@/types/api";
import type { Database } from "@/types/database";
import type { LeadStatus } from "@/types/lead";

export interface UpcomingFollowUp {
  id: string;
  full_name: string;
  company_name: string | null;
  status: LeadStatus;
  follow_up_date: string;
}

async function countLeadsByStatus(
  supabase: SupabaseClient<Database>,
  userId: string,
  status?: LeadStatus
): Promise<number> {
  let query = supabase
    .from("leads")
    .select("id", { count: "exact", head: true })
    .eq("user_id", userId);

  if (status) {
    query = query.eq("status", status);
  }

  const { count, error } = await query;
  if (error) {
    throw new Error(`Failed to count leads${status ? ` (${status})` : ""}: ${error.message}`);
  }

  return count ?? 0;
}

/**
 * Fetches live lead counts scoped to the authenticated user using parallel
 * database count queries.
 */
export async function getDashboardStats(
  supabase: SupabaseClient<Database>,
  userId: string
): Promise<DashboardStats> {
  const [total, newCount, followUp, converted, lost] = await Promise.all([
    countLeadsByStatus(supabase, userId),
    countLeadsByStatus(supabase, userId, "New"),
    countLeadsByStatus(supabase, userId, "Follow-up"),
    countLeadsByStatus(supabase, userId, "Converted"),
    countLeadsByStatus(supabase, userId, "Lost"),
  ]);

  return {
    total,
    new: newCount,
    followUp,
    converted,
    lost,
  };
}

/**
 * Fetches the next 5 upcoming follow-ups (today or later) ordered soonest first.
 */
export async function getUpcomingFollowUps(
  supabase: SupabaseClient<Database>,
  userId: string
): Promise<UpcomingFollowUp[]> {
  const today = new Date().toISOString().slice(0, 10);

  const { data, error } = await supabase
    .from("leads")
    .select("id, full_name, company_name, status, follow_up_date")
    .eq("user_id", userId)
    .not("follow_up_date", "is", null)
    .gte("follow_up_date", today)
    .order("follow_up_date", { ascending: true })
    .limit(5);

  if (error) {
    throw new Error(`Failed to fetch upcoming follow-ups: ${error.message}`);
  }

  return (data ?? []).filter(
    (row): row is UpcomingFollowUp => row.follow_up_date !== null
  );
}
