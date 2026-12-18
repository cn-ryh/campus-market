import axios, { type AxiosRequestConfig } from "axios";

import { getAccessToken, notifyUnauthorized } from "@/lib/auth-token";
import { API_BASE_URL } from "@/lib/config";
import type { ApiEnvelope } from "@/types/api";

export { API_BASE_URL };

export class ApiError extends Error {
  readonly status?: number;
  readonly code?: number;

  constructor(message: string, status?: number, code?: number) {
    super(message);
    this.name = "ApiError";
    this.status = status;
    this.code = code;
  }
}

export const http = axios.create({
  baseURL: API_BASE_URL,
  timeout: 10_000,
  headers: {
    "Content-Type": "application/json",
  },
});

http.interceptors.request.use((config) => {
  const token = getAccessToken();

  if (token && !config.headers.get("Authorization")) {
    config.headers.set("Authorization", `Bearer ${token}`);
  }

  return config;
});

http.interceptors.response.use(
  (response) => {
    const body = response.data as Partial<ApiEnvelope<unknown>> | undefined;

    if (body && typeof body.code === "number" && body.code !== 0) {
      return Promise.reject(
        new ApiError(
          body.message || "请求失败，请稍后重试",
          response.status,
          body.code,
        ),
      );
    }

    return response;
  },
  (error: unknown) => {
    if (axios.isCancel(error)) {
      return Promise.reject(error);
    }

    if (error instanceof ApiError) {
      return Promise.reject(error);
    }

    if (axios.isAxiosError(error)) {
      if (error.response?.status === 401) {
        notifyUnauthorized();
      }

      const body = error.response?.data as
        | Partial<ApiEnvelope<unknown>>
        | undefined;

      const message =
        body?.message ||
        (error.code === "ECONNABORTED"
          ? "请求超时，请稍后重试"
          : "网络请求失败，请检查 mock 服务是否已启动");

      return Promise.reject(
        new ApiError(message, error.response?.status, body?.code),
      );
    }

    return Promise.reject(
      new ApiError(
        error instanceof Error ? error.message : "发生未知错误，请稍后重试",
      ),
    );
  },
);

export async function apiRequest<T>(config: AxiosRequestConfig): Promise<T> {
  const response = await http.request<ApiEnvelope<T>>(config);
  const body = response.data;

  if (!body || typeof body.code !== "number" || body.code !== 0) {
    throw new ApiError(body?.message || "响应格式不正确", response.status);
  }

  return body.data;
}

export function isRequestCanceled(error: unknown): boolean {
  return (
    axios.isCancel(error) ||
    (axios.isAxiosError(error) && error.code === "ERR_CANCELED")
  );
}

export function getErrorMessage(error: unknown): string {
  if (error instanceof ApiError) {
    return error.message;
  }

  if (error instanceof Error) {
    return error.message;
  }

  return "发生未知错误，请稍后重试";
}
