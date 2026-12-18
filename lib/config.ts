export type ApiMode = "mock" | "gateway";

function resolveApiMode(): ApiMode {
  return process.env.NEXT_PUBLIC_API_MODE === "gateway" ? "gateway" : "mock";
}

export const API_MODE = resolveApiMode();
export const IS_GATEWAY_MODE = API_MODE === "gateway";

const MOCK_API_BASE_URL =
  process.env.NEXT_PUBLIC_API_BASE_URL ?? "http://127.0.0.1:3001";
const GATEWAY_BASE_URL =
  process.env.NEXT_PUBLIC_GATEWAY_BASE_URL ?? "http://127.0.0.1:8080";

export const API_BASE_URL = (
  IS_GATEWAY_MODE ? GATEWAY_BASE_URL : MOCK_API_BASE_URL
).replace(/\/+$/, "");
