import { NextResponse } from "next/server";
import { runVehicleSearch } from "@/lib/search/query-builder";
import { parseSearchParams } from "@/lib/search/schema";

export async function GET(request: Request) {
  const url = new URL(request.url);
  const params: Record<string, string> = {};
  url.searchParams.forEach((value, key) => {
    params[key] = value;
  });
  const result = await runVehicleSearch(parseSearchParams(params));
  return NextResponse.json({ total: result.total });
}
