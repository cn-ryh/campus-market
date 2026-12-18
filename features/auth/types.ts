export type UserRole = "BUYER" | "SELLER";

export interface LoginInput {
  account: string;
  password: string;
}

export interface LoginResult {
  token: string;
  accountId: number;
  userId: number;
  role: UserRole;
  name: string;
}

export interface AuthUser {
  accountId: number;
  userId: number;
  role: UserRole;
  name: string;
}

export interface RegisterBuyerInput {
  account: string;
  password: string;
  name: string;
  phone: string;
}

export interface RegisterSellerInput extends RegisterBuyerInput {
  shopName: string;
}
