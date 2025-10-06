"use server";

import { axiosBaseApi } from "@/lib/http-requests";
import { TaskSchemaInfer } from "@/validations/task";

export async function getTask(id: number) {
  const response = await axiosBaseApi.get(`/tasks/${id}`);

  const { data } = response.data;

  return {
    ...data,
    dueDate: data?.dueDate ? new Date(data.dueDate) : null,
  } as TaskSchemaInfer;
}
