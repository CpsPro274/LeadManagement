import { requireApiAuth } from "@/lib/api/auth";
import { AppError, handleApiError } from "@/lib/api/errors";
import { jsonSuccess } from "@/lib/api/response";
import { getDashboardStats } from "@/lib/dashboard/stats";

export async function GET() {
  try {
    const { supabase, user } = await requireApiAuth();
    const stats = await getDashboardStats(supabase, user.id).catch(() => {
      throw new AppError(500, "Failed to compute dashboard statistics.");
    });

    return jsonSuccess(stats);
  } catch (error) {
    return handleApiError(error);
  }
}
