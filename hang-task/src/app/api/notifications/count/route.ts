import { axiosBaseApi } from "@/lib/http-requests";
import { NextRequest, NextResponse } from "next/server";
import qs from "query-string";

export async function GET(request: NextRequest) {
  const searchParams = request.nextUrl.searchParams;

  const allParams: Record<string, string> = {};

  for (const [key, value] of searchParams.entries()) {
    allParams[key] = value;
  }

  const response = await axiosBaseApi.get(
    `/notifications/count?${qs.stringify(allParams)}`,
  );

  const { data } = response.data;

  return NextResponse.json(data);
}
