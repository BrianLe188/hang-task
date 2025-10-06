"use server";

import { axiosBaseApi } from "@/lib/http-requests";
import { UserBaseSchemaInfer } from "@/validations/user";

export async function getUser(id: number) {
  const response = await axiosBaseApi.get(`/users/${id}`);

  const { data } = response.data;

  return data as UserBaseSchemaInfer;
}

export async function getUsers() {
  const response = await axiosBaseApi.get(`/users`);

  const { data } = response.data;

  return data;
}
