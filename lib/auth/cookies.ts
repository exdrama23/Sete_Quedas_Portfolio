import type { NextResponse } from "next/server";

import type { TokenPair } from "./types";

export const ACCESS_COOKIE = "sq_access_token";
export const REFRESH_COOKIE = "sq_refresh_token";

const BASE_COOKIE_OPTIONS = {
  httpOnly: true,
  secure: process.env.NODE_ENV === "production",
  sameSite: "lax" as const,
  path: "/",
};

export function setAuthCookies(
  response: NextResponse,
  tokens: TokenPair,
): void {
  response.cookies.set({
    name: ACCESS_COOKIE,
    value: tokens.accessToken,
    ...BASE_COOKIE_OPTIONS,
    maxAge: tokens.accessMaxAge,
  });

  response.cookies.set({
    name: REFRESH_COOKIE,
    value: tokens.refreshToken,
    ...BASE_COOKIE_OPTIONS,
    maxAge: tokens.refreshMaxAge,
  });
}

export function clearAuthCookies(response: NextResponse): void {
  response.cookies.set({
    name: ACCESS_COOKIE,
    value: "",
    ...BASE_COOKIE_OPTIONS,
    maxAge: 0,
  });

  response.cookies.set({
    name: REFRESH_COOKIE,
    value: "",
    ...BASE_COOKIE_OPTIONS,
    maxAge: 0,
  });
}
