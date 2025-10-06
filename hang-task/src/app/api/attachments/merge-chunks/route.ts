import { axiosBaseApi } from "@/lib/http-requests";
import { NextRequest, NextResponse } from "next/server";

export async function POST(request: NextRequest) {
  const pointerKey = request.headers.get("x-pointer-key");
  const fileName = request.headers.get("x-filename");
  const totalChunks = request.headers.get("x-total-chunk");

  const response = await axiosBaseApi.post(
    "/attachments/merge-chunks",
    {},
    {
      headers: {
        "x-pointer-key": pointerKey,
        "x-filename": fileName,
        "x-total-chunk": totalChunks,
      },
    },
  );

  const { data } = response.data;

  return NextResponse.json(data);
}
