export const AUTH_UNAUTHORIZED_EVENT = "campus-market:auth-unauthorized";

const ACCESS_TOKEN_KEY = "campus-market.access-token";

let memoryToken: string | null | undefined;

function getStorage(): Storage | null {
  if (typeof window === "undefined") {
    return null;
  }

  return window.sessionStorage;
}

export function getAccessToken(): string | null {
  if (memoryToken !== undefined) {
    return memoryToken;
  }

  try {
    memoryToken = getStorage()?.getItem(ACCESS_TOKEN_KEY) ?? null;
  } catch {
    memoryToken = null;
  }

  return memoryToken;
}

export function setAccessToken(token: string): void {
  memoryToken = token;

  try {
    getStorage()?.setItem(ACCESS_TOKEN_KEY, token);
  } catch {
    // Token remains available in memory if session storage is unavailable.
  }
}

export function clearAccessToken(): void {
  memoryToken = null;

  try {
    getStorage()?.removeItem(ACCESS_TOKEN_KEY);
  } catch {
    // Ignore storage failures during logout or unauthorized cleanup.
  }
}

export function notifyUnauthorized(): void {
  clearAccessToken();

  if (typeof window !== "undefined") {
    window.dispatchEvent(new Event(AUTH_UNAUTHORIZED_EVENT));
  }
}
