import { apiRequest } from "@/lib/api-client";

import type {
  LoginInput,
  LoginResult,
  RegisterBuyerInput,
  RegisterSellerInput,
} from "./types";

export function login(input: LoginInput): Promise<LoginResult> {
  return apiRequest<LoginResult>({
    url: "/api/accounts/login",
    method: "POST",
    data: input,
  });
}

export function registerBuyer(input: RegisterBuyerInput): Promise<unknown> {
  return apiRequest<unknown>({
    url: "/api/buyers/register",
    method: "POST",
    data: input,
  });
}

export function registerSeller(input: RegisterSellerInput): Promise<unknown> {
  return apiRequest<unknown>({
    url: "/api/sellers/register",
    method: "POST",
    data: input,
  });
}
