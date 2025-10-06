"use server";

import { axiosBaseApi } from "@/lib/http-requests";

export async function sendMessage(body: {
  taskId: number;
  type: string;
  extra: { value: string };
}) {
  const response = await axiosBaseApi.post("/activities", body);

  const { data } = response.data;

  return data;
}
