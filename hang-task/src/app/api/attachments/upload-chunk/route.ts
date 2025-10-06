/* eslint-disable @typescript-eslint/no-explicit-any */
import { axiosBaseApi } from "@/lib/http-requests";
import { NextRequest, NextResponse } from "next/server";

export async function POST(request: NextRequest) {
  const pointerKey = request.headers.get("x-pointer-key");
  const fileName = request.headers.get("x-filename");
  const chunkIndex = request.headers.get("x-chunk-index");

  if (!pointerKey || !fileName || chunkIndex === null) {
    return NextResponse.json(
      {
        chunkIndex,
        error: "error",
        message: "Missing header",
      },
      { status: 400 },
    );
  }

  try {
    const chunk = await request.arrayBuffer();

    const response = await axiosBaseApi.post(
      "/attachments/upload-chunk",
      chunk,
      {
        headers: {
          "x-pointer-key": pointerKey,
          "x-filename": fileName,
          "x-chunk-index": chunkIndex,
          "Content-Type": "application/octet-stream",
        },
        maxContentLength: Infinity,
        maxBodyLength: Infinity,
      },
    );

    const { data } = response.data;

    return NextResponse.json(data);
  } catch (error: any) {
    return NextResponse.json(
      { chunkIndex, ...error.response.data },
      { status: error.response?.status || 500 },
    );
  }
}
