"use client";

import { useEffect, useSyncExternalStore } from "react";

import {
  AUTH_UNAUTHORIZED_EVENT,
  clearAccessToken,
  setAccessToken,
} from "@/lib/auth-token";

import type { AuthUser, LoginResult } from "./types";

const AUTH_USER_KEY = "campus-market.auth-user";

let cachedUser: AuthUser | null | undefined;
const listeners = new Set<() => void>();

function readStoredUser(): AuthUser | null {
  if (typeof window === "undefined") {
    return null;
  }

  try {
    const raw = window.sessionStorage.getItem(AUTH_USER_KEY);
    return raw ? (JSON.parse(raw) as AuthUser) : null;
  } catch {
    return null;
  }
}

function getSnapshot(): AuthUser | null {
  if (cachedUser === undefined) {
    cachedUser = readStoredUser();
  }

  return cachedUser;
}

function getServerSnapshot(): AuthUser | null {
  return null;
}

function subscribe(listener: () => void): () => void {
  listeners.add(listener);

  const handleStorage = (event: StorageEvent) => {
    if (event.key === AUTH_USER_KEY) {
      cachedUser = readStoredUser();
      listener();
    }
  };

  window.addEventListener("storage", handleStorage);

  return () => {
    listeners.delete(listener);
    window.removeEventListener("storage", handleStorage);
  };
}

function emitChange(): void {
  listeners.forEach((listener) => listener());
}

export function saveAuthSession(result: LoginResult): void {
  const user: AuthUser = {
    accountId: result.accountId,
    userId: result.userId,
    role: result.role,
    name: result.name,
  };

  setAccessToken(result.token);
  cachedUser = user;

  try {
    window.sessionStorage.setItem(AUTH_USER_KEY, JSON.stringify(user));
  } catch {
    // The token and in-memory user remain available for this tab.
  }

  emitChange();
}

export function clearAuthSession(): void {
  clearAccessToken();
  cachedUser = null;

  try {
    window.sessionStorage.removeItem(AUTH_USER_KEY);
  } catch {
    // Ignore storage failures during logout.
  }

  emitChange();
}

export function useAuthSession(): AuthUser | null {
  const user = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);

  useEffect(() => {
    const handleUnauthorized = () => clearAuthSession();
    window.addEventListener(AUTH_UNAUTHORIZED_EVENT, handleUnauthorized);

    return () => {
      window.removeEventListener(AUTH_UNAUTHORIZED_EVENT, handleUnauthorized);
    };
  }, []);

  return user;
}
