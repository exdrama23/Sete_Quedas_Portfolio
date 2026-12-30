import { NextResponse, type NextRequest } from "next/server";

import { REFRESH_COOKIE, setAuthCookies } from "@/lib/auth/cookies";
import { createTokenPair, verifyRefreshToken } from "@/lib/auth/tokens";
import { handleApiError, HttpError } from "@/lib/http";
import { prisma } from "@/lib/prisma";
import { toPublicUser } from "@/lib/serializers";

async function getRefreshToken(request: NextRequest): Promise<string | null> {
  const cookieToken = request.cookies.get(REFRESH_COOKIE)?.value;
  if (cookieToken) return cookieToken;

  const body = (await request.json().catch(() => null)) as
    | { refreshToken?: unknown }
    | null;

  return typeof body?.refreshToken === "string" && body.refreshToken
    ? body.refreshToken
    : null;
}

export async function POST(request: NextRequest) {
  try {
    const token = await getRefreshToken(request);

    if (!token) {
      throw new HttpError(
        401,
        "INVALID_REFRESH_TOKEN",
        "Sessão expirada. Faça login novamente.",
      );
    }

    const payload = await verifyRefreshToken(token);

    if (!payload) {
      throw new HttpError(
        401,
        "INVALID_REFRESH_TOKEN",
        "Sessão expirada. Faça login novamente.",
      );
    }

    const user = await prisma.user.findUnique({
      where: { id: payload.id },
      include: { accessRole: true },
    });

    if (
      !user ||
      !user.active ||
      user.tokenVersion !== payload.tokenVersion
    ) {
      throw new HttpError(
        401,
        "INVALID_REFRESH_TOKEN",
        "Sessão expirada. Faça login novamente.",
      );
    }

    const tokens = await createTokenPair({
      id: user.id,
      name: user.name,
      email: user.email,
      role: user.role,
      professorId: user.professorId,
      tokenVersion: user.tokenVersion,
    });

    const response = NextResponse.json({
      user: toPublicUser(user),
      expiresIn: tokens.accessMaxAge,
    });

    setAuthCookies(response, tokens);

    return response;
  } catch (error) {
    return handleApiError(error);
  }
}
