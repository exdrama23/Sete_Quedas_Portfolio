import { NextResponse, type NextRequest } from "next/server";

import { ACCESS_COOKIE, REFRESH_COOKIE } from "@/lib/auth/cookies";
import { verifyAccessToken, verifyRefreshToken } from "@/lib/auth/tokens";
import { ROLE_HOME } from "@/lib/auth/types";
import { eventIdFromParam } from "@/lib/event-types";
import { PUBLIC_EVENT_WHERE } from "@/lib/events";
import { prisma } from "@/lib/prisma";

export default async function proxy(request: NextRequest) {
  const { pathname, search } = request.nextUrl;

  // O app/loading.tsx faz a página responder 200 antes do notFound(); o 404 sai daqui.
  if (pathname.startsWith("/eventos/")) {
    const exists = await prisma.classEvent.count({
      where: { ...PUBLIC_EVENT_WHERE, id: eventIdFromParam(pathname) },
    });
    return exists
      ? NextResponse.next()
      : NextResponse.rewrite(new URL("/evento-nao-encontrado", request.url), { status: 404 });
  }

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

  // /dashboard: quem tem cargo também entra; o layout confere no banco.
  if (pathname.startsWith("/professor") && session.role !== "PROFESSOR") {
    return NextResponse.redirect(new URL(ROLE_HOME[session.role], request.url));
  }

  if (pathname.startsWith("/aluno") && session.role !== "ALUNO") {
    return NextResponse.redirect(new URL(ROLE_HOME[session.role], request.url));
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/professor/:path*", "/aluno/:path*", "/dashboard/:path*", "/eventos/:slug"],
};
