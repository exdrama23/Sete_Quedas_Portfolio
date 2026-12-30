import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import type { NextRequest } from "next/server";

import { findOwnedEvent } from "@/lib/events";
import { HttpError } from "@/lib/http";
import { prisma } from "@/lib/prisma";

import { ACCESS_COOKIE, REFRESH_COOKIE } from "./cookies";
import {
  ALL_PERMISSIONS,
  can,
  hasAnyArea,
  toPermissions,
  type Area,
  type Level,
  type Permissions,
} from "./permissions";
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

export function forbidden(): HttpError {
  return new HttpError(
    403,
    "FORBIDDEN",
    "Você não tem permissão para acessar este recurso.",
  );
}

export interface Access {
  userId: string;
  isProfessor: boolean;
  /** Professor dono dos dados; para o próprio professor, o id dele. */
  ownerId: string;
  accessRoleId: string | null;
  permissions: Permissions;
}

/** Papel e cargo vêm sempre do banco: o token só identifica o usuário. */
export async function loadAccess(auth: AuthTokenPayload): Promise<Access> {
  const user = await prisma.user.findUnique({
    where: { id: auth.id },
    include: { accessRole: true },
  });

  if (!user || !user.active) throw forbidden();
  if (user.tokenVersion !== auth.tokenVersion) {
    throw new HttpError(401, "UNAUTHORIZED", "Sessão expirada ou não autenticada.");
  }

  if (user.role === "PROFESSOR") {
    return { userId: user.id, isProfessor: true, ownerId: user.id, accessRoleId: null, permissions: ALL_PERMISSIONS };
  }

  const role =
    user.accessRole && user.accessRole.professorId === user.professorId ? user.accessRole : null;

  return {
    userId: user.id,
    isProfessor: false,
    ownerId: user.professorId ?? "",
    accessRoleId: role?.id ?? null,
    permissions: toPermissions(role?.permissions),
  };
}

/** 403 se não tiver o nível pedido em nenhuma das áreas. */
export function assertArea(
  access: Access,
  area: Area | Area[],
  level: Exclude<Level, "nenhum">,
): void {
  if (![area].flat().some((item) => can(access.permissions, item, level))) {
    throw forbidden();
  }
}

export async function requireArea(
  request: NextRequest,
  area: Area | Area[],
  level: Exclude<Level, "nenhum">,
): Promise<Access> {
  const access = await loadAccess(await requireApiUser(request));
  assertArea(access, area, level);
  return access;
}

/** Aulas são da área Calendário; eventos, da área Eventos. */
export async function requireOwnedEvent(
  request: NextRequest,
  eventId: string,
  level: Exclude<Level, "nenhum">,
) {
  const access = await requireArea(request, ["calendario", "eventos"], level);
  const event = await findOwnedEvent(access.ownerId, eventId);
  assertArea(access, event.kind === "EVENTO" ? "eventos" : "calendario", level);
  return event;
}

export async function requireDashboardUser(): Promise<void> {
  const session = await requirePageUser();
  if (!hasAnyArea((await loadAccess(session)).permissions)) {
    redirect(ROLE_HOME[session.role]);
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
