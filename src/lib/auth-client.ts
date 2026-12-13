"use client";

import { jwtClient } from "better-auth/client/plugins";
import { createAuthClient } from "better-auth/react";

export const authClient = createAuthClient({
  baseURL:
    typeof window !== "undefined"
      ? window.location.origin
      : process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000",
  plugins: [jwtClient()],
});

const TOKEN_STORAGE_KEY = "booknook_jwt_token";
const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000";

export function getStoredToken(): string | null {
  if (typeof window === "undefined") return null;
  return localStorage.getItem(TOKEN_STORAGE_KEY);
}

export function clearStoredToken(): void {
  if (typeof window === "undefined") return;
  localStorage.removeItem(TOKEN_STORAGE_KEY);
}

export async function syncJwtToken(user: {
  email?: string | null;
  name?: string | null;
}): Promise<string | null> {
  if (!user?.email) return null;

  try {
    const res = await fetch(`${API_BASE_URL}/api/jwt`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        email: user.email,
        name: user.name || "Reader",
      }),
    });

    if (!res.ok) return null;
    const data = await res.json();
    const token = data?.token || data?.accessToken;
    if (token && typeof window !== "undefined") {
      localStorage.setItem(TOKEN_STORAGE_KEY, token);
      return token as string;
    }
    return null;
  } catch {
    return null;
  }
}

export async function authFetch(
  path: string,
  init: RequestInit = {},
): Promise<Response> {
  const token = getStoredToken();
  const headers = new Headers(init.headers || {});

  if (!headers.has("Content-Type") && !(init.body instanceof FormData)) {
    headers.set("Content-Type", "application/json");
  }
  if (token) {
    headers.set("Authorization", `Bearer ${token}`);
  }

  return fetch(`${API_BASE_URL}${path}`, {
    ...init,
    headers,
  });
}