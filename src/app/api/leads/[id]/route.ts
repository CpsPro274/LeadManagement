import type { NextRequest } from "next/server";
import { requireApiAuth } from "@/lib/api/auth";
import { AppError, handleApiError } from "@/lib/api/errors";
import { jsonSuccess } from "@/lib/api/response";
import { leadIdSchema, updateLeadSchema } from "@/lib/validations/lead";

interface RouteContext {
  params: Promise<{ id: string }>;
}

export async function GET(_request: NextRequest, context: RouteContext) {
  try {
    const { supabase, user } = await requireApiAuth();
    const { id: rawId } = await context.params;
    const id = leadIdSchema.parse(rawId);

    const { data, error } = await supabase
      .from("leads")
      .select("*")
      .eq("id", id)
      .eq("user_id", user.id)
      .maybeSingle();

    if (error) {
      throw new AppError(500, "Failed to fetch lead.");
    }

    if (!data) {
      throw new AppError(404, "Lead not found.");
    }

    return jsonSuccess(data);
  } catch (error) {
    return handleApiError(error);
  }
}

export async function PATCH(request: NextRequest, context: RouteContext) {
  try {
    const { supabase, user } = await requireApiAuth();
    const { id: rawId } = await context.params;
    const id = leadIdSchema.parse(rawId);

    const body: unknown = await request.json();
    const payload = updateLeadSchema.parse(body);

    const { data, error } = await supabase
      .from("leads")
      .update(payload)
      .eq("id", id)
      .eq("user_id", user.id)
      .select("*")
      .maybeSingle();

    if (error) {
      throw new AppError(500, "Failed to update lead.");
    }

    if (!data) {
      throw new AppError(404, "Lead not found.");
    }

    return jsonSuccess(data);
  } catch (error) {
    return handleApiError(error);
  }
}

export async function DELETE(_request: NextRequest, context: RouteContext) {
  try {
    const { supabase, user } = await requireApiAuth();
    const { id: rawId } = await context.params;
    const id = leadIdSchema.parse(rawId);

    const { data, error } = await supabase
      .from("leads")
      .delete()
      .eq("id", id)
      .eq("user_id", user.id)
      .select("id")
      .maybeSingle();

    if (error) {
      throw new AppError(500, "Failed to delete lead.");
    }

    if (!data) {
      throw new AppError(404, "Lead not found.");
    }

    return jsonSuccess({ id: data.id });
  } catch (error) {
    return handleApiError(error);
  }
}
