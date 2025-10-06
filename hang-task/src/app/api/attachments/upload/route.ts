import { axiosBaseApi } from "@/lib/http-requests";
import { NextRequest, NextResponse } from "next/server";

export async function POST(request: NextRequest) {
  const formData = await request.formData();

  const pointerKey = request.headers.get("x-pointer-key");

  const response = await axiosBaseApi.post("/attachments/upload", formData, {
    headers: {
      "Content-Type": "multipart/form-data",
      "x-pointer-key": pointerKey,
    },
  });

  const { data } = response.data;

  return NextResponse.json(data);
}
