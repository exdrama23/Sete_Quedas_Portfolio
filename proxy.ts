import { NextResponse, type NextRequest } from "next/server";

import { ACCESS_COOKIE, REFRESH_COOKIE } from "@/lib/auth/cookies";
import { verifyAccessToken, verifyRefreshToken } from "@/lib/auth/tokens";
import { ROLE_HOME } from "@/lib/auth/types";

export default async function proxy(request: NextRequest) {
  const { pathname, search } = request.nextUrl;

  const accessToken = request.cookies.get(ACCESS_COOKIE)?.value;
  let session = accessToken ? await verifyAccessToken(accessToken) : null;

  if (!session) {
    const refreshToken = request.cookies.get(REFRESH_COOKIE)?.value;
    session = refreshToken ? await verifyRefreshToken(refreshToken) : null;
  }

  if (!session) {
    const loginUrl = new URL("/login", request.url);
    loginUrl.searchParams.set("redirect", `${pathname}${search}`);
    return NextResponse.redirect(loginUrl);
  }

  if ((pathname.startsWith("/professor") || pathname.startsWith("/dashboard")) && session.role !== "PROFESSOR") {
    return NextResponse.redirect(new URL(ROLE_HOME[session.role], request.url));
  }

  if (pathname.startsWith("/aluno") && session.role !== "ALUNO") {
    return NextResponse.redirect(new URL(ROLE_HOME[session.role], request.url));
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/calendario/:path*", "/professor/:path*", "/aluno/:path*", "/dashboard/:path*"],
};
