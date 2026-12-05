import { NextResponse } from "next/server";
import type { ApiSuccessBody, PaginatedLeadsResponse } from "@/types/api";

export function jsonSuccess<T>(
  data: T,
  status = 200
): NextResponse<ApiSuccessBody<T>> {
  return NextResponse.json({ data }, { status });
}

export function jsonPaginated(
  payload: PaginatedLeadsResponse,
  status = 200
): NextResponse<PaginatedLeadsResponse> {
  return NextResponse.json(payload, { status });
}
