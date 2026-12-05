import type { User } from "@supabase/supabase-js";
import { createClient } from "@/lib/supabase/server";
import { AppError } from "@/lib/api/errors";

export interface AuthenticatedContext {
  supabase: Awaited<ReturnType<typeof createClient>>;
  user: User;
}

/**
 * Verifies the user session server-side for API Route Handlers and throws a
 * typed 401 AppError if the caller is unauthenticated.
 */
export async function requireApiAuth(): Promise<AuthenticatedContext> {
  const supabase = await createClient();
  const {
    data: { user },
    error,
  } = await supabase.auth.getUser();

  if (error || !user) {
    throw new AppError(401, "Unauthorized. Please sign in to continue.");
  }

  return { supabase, user };
}
