import axios from "axios";
import { getSessionValue } from "@/actions/auth";

export const axiosBaseApi = axios.create({
  baseURL: process.env.BASE_API_URL,
  headers: {
    "Content-Type": "application/json",
  },
  withCredentials: true,
});

axiosBaseApi.interceptors.request.use(async (config) => {
  const { accessToken } = await getSessionValue();

  if (accessToken) {
    config.headers.Authorization = `Bearer ${accessToken}`;
  }

  return config;
});
