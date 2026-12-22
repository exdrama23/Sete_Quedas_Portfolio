import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import type { NextRequest } from "next/server";

import { HttpError } from "@/lib/http";
import { prisma } from "@/lib/prisma";

import { ACCESS_COOKIE, REFRESH_COOKIE } from "./cookies";
import { verifyAccessToken, verifyRefreshToken } from "./tokens";
import { ROLE_HOME, type AuthTokenPayload, type Role } from "./types";

async function getApiUser(
  request: NextRequest,
): Promise<AuthTokenPayload | null> {
  const authorization = request.headers.get("authorization");

  if (authorization?.toLowerCase().startsWith("bearer ")) {
    const token = authorization.slice(7).trim();
    if (token) {
      return verifyAccessToken(token);
    }
  }

  const cookieToken = request.cookies.get(ACCESS_COOKIE)?.value;
  if (!cookieToken) return null;

  return verifyAccessToken(cookieToken);
}

export async function getServerSession(): Promise<AuthTokenPayload | null> {
  const cookieStore = await cookies();

  const accessToken = cookieStore.get(ACCESS_COOKIE)?.value;
  if (accessToken) {
    const session = await verifyAccessToken(accessToken);
    if (session) return session;
  }

  const refreshToken = cookieStore.get(REFRESH_COOKIE)?.value;
  if (refreshToken) {
    return verifyRefreshToken(refreshToken);
  }

  return null;
}

export async function requireApiUser(
  request: NextRequest,
): Promise<AuthTokenPayload> {
  const user = await getApiUser(request);

  if (!user) {
    throw new HttpError(
      401,
      "UNAUTHORIZED",
      "Sessão expirada ou não autenticada.",
    );
  }

  return user;
}

export function ensureRole(user: AuthTokenPayload, roles: Role[]): void {
  if (!roles.includes(user.role)) {
    throw new HttpError(
      403,
      "FORBIDDEN",
      "Você não tem permissão para acessar este recurso.",
    );
  }
}

export async function getVerifiedServerSession(): Promise<AuthTokenPayload | null> {
  const session = await getServerSession();
  if (!session) return null;

  const user = await prisma.user.findUnique({ where: { id: session.id } });

  if (!user || !user.active || user.tokenVersion !== session.tokenVersion) {
    return null;
  }

  return {
    id: user.id,
    name: user.name,
    email: user.email,
    role: user.role,
    professorId: user.professorId,
    tokenVersion: user.tokenVersion,
  };
}

export async function requirePageUser(roles?: Role[]): Promise<AuthTokenPayload> {
  const session = await getVerifiedServerSession();

  if (!session) {
    redirect("/login");
  }

  if (roles && !roles.includes(session.role)) {
    redirect(ROLE_HOME[session.role]);
  }

  return session;
}

export function getEventScope(
  user: AuthTokenPayload,
): { professorId: string } | null {
  if (user.role === "PROFESSOR") {
    return { professorId: user.id };
  }

  return user.professorId ? { professorId: user.professorId } : null;
}
