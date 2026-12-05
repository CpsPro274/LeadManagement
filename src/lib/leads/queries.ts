import { notFound, redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { leadIdSchema } from "@/lib/validations/lead";
import type { Lead } from "@/types/lead";

/**
 * Fetches a single lead owned by the authenticated user on the server,
 * invoking notFound() when the ID is invalid or the record does not exist.
 */
export async function getOwnedLeadOrNotFound(rawId: string): Promise<Lead> {
  const parsedId = leadIdSchema.safeParse(rawId);
  if (!parsedId.success) {
    notFound();
  }

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/login");
  }

  const { data, error } = await supabase
    .from("leads")
    .select("*")
    .eq("id", parsedId.data)
    .eq("user_id", user.id)
    .maybeSingle();

  if (error) {
    throw new Error(`Failed to load lead: ${error.message}`);
  }

  if (!data) {
    notFound();
  }

  return data;
}
