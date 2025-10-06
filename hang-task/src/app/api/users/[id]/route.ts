import { axiosBaseApi } from "@/lib/http-requests";
import { NextRequest, NextResponse } from "next/server";

export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  const { id } = await params;
  const body = await request.json();

  const response = await axiosBaseApi.put(`/users/${id}`, body);

  const { data } = response.data;

  return NextResponse.json(data);
}

export async function DELETE(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  const { id } = await params;

  const response = await axiosBaseApi.delete(`/users/${id}`);

  const { data } = response.data;

  return NextResponse.json(data);
}
