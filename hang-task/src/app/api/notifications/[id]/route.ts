import { axiosBaseApi } from "@/lib/http-requests";
import { NextRequest, NextResponse } from "next/server";

export async function DELETE(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  const { id } = await params;

  const response = await axiosBaseApi.delete(`/notifications/${id}`);

  const { data } = response.data;

  return NextResponse.json(data);
}
