import type { NextRequest } from "next/server";
import { requireApiAuth } from "@/lib/api/auth";
import { AppError, handleApiError } from "@/lib/api/errors";
import { jsonPaginated, jsonSuccess } from "@/lib/api/response";
import { createLeadSchema, leadQuerySchema } from "@/lib/validations/lead";

function buildPostgrestIlikePattern(rawSearch: string): string {
  const escaped = rawSearch
    .replace(/\\/g, "\\\\")
    .replace(/%/g, "\\%")
    .replace(/_/g, "\\_")
    .replace(/"/g, "");
  return `"%${escaped}%"`;
}

export async function GET(request: NextRequest) {
  try {
    const { supabase, user } = await requireApiAuth();
    const { searchParams } = request.nextUrl;

    const queryInput = leadQuerySchema.parse({
      search: searchParams.get("search") ?? undefined,
      status: searchParams.get("status") ?? undefined,
      sort: searchParams.get("sort") ?? undefined,
      page: searchParams.get("page") ?? undefined,
      pageSize: searchParams.get("pageSize") ?? undefined,
    });

    const { search, status, sort, page, pageSize } = queryInput;
    const from = (page - 1) * pageSize;
    const to = from + pageSize - 1;

    let query = supabase
      .from("leads")
      .select("*", { count: "exact" })
      .eq("user_id", user.id);

    if (status && status !== "All") {
      query = query.eq("status", status);
    }

    if (search.length > 0) {
      const pattern = buildPostgrestIlikePattern(search);
      query = query.or(
        `full_name.ilike.${pattern},email.ilike.${pattern},contact_number.ilike.${pattern}`
      );
    }

    const { data, count, error } = await query
      .order("created_at", { ascending: sort === "asc" })
      .range(from, to);

    if (error) {
      // Handle requested page exceeding total available rows cleanly.
      if (error.code === "PGRST103") {
        let countQuery = supabase
          .from("leads")
          .select("id", { count: "exact", head: true })
          .eq("user_id", user.id);

        if (status && status !== "All") {
          countQuery = countQuery.eq("status", status);
        }

        if (search.length > 0) {
          const pattern = buildPostgrestIlikePattern(search);
          countQuery = countQuery.or(
            `full_name.ilike.${pattern},email.ilike.${pattern},contact_number.ilike.${pattern}`
          );
        }

        const { count: fallbackCount, error: countError } = await countQuery;
        if (countError) {
          throw new AppError(500, "Failed to load leads.");
        }

        const total = fallbackCount ?? 0;
        const totalPages = total === 0 ? 0 : Math.ceil(total / pageSize);
        return jsonPaginated({
          data: [],
          total,
          page,
          pageSize,
          totalPages,
        });
      }

      throw new AppError(500, "Failed to load leads.");
    }

    const total = count ?? 0;
    const totalPages = total === 0 ? 0 : Math.ceil(total / pageSize);

    return jsonPaginated({
      data: data ?? [],
      total,
      page,
      pageSize,
      totalPages,
    });
  } catch (error) {
    return handleApiError(error);
  }
}

export async function POST(request: NextRequest) {
  try {
    const { supabase, user } = await requireApiAuth();
    const body: unknown = await request.json();
    const payload = createLeadSchema.parse(body);

    const { data, error } = await supabase
      .from("leads")
      .insert({
        user_id: user.id,
        full_name: payload.full_name,
        email: payload.email,
        contact_number: payload.contact_number,
        company_name: payload.company_name ?? null,
        lead_source: payload.lead_source ?? null,
        status: payload.status,
        follow_up_date: payload.follow_up_date ?? null,
        remarks: payload.remarks ?? null,
      })
      .select("*")
      .single();

    if (error || !data) {
      throw new AppError(500, "Failed to create lead.");
    }

    return jsonSuccess(data, 201);
  } catch (error) {
    return handleApiError(error);
  }
}
