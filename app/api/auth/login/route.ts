import { NextResponse, type NextRequest } from "next/server";

import { setAuthCookies } from "@/lib/auth/cookies";
import { verifyPassword } from "@/lib/auth/password";
import { createTokenPair } from "@/lib/auth/tokens";
import { handleApiError, HttpError, parseJsonBody } from "@/lib/http";
import { prisma } from "@/lib/prisma";
import { toPublicUser } from "@/lib/serializers";
import { loginSchema } from "@/lib/validations/auth";

export async function POST(request: NextRequest) {
  try {
    const { email, password } = loginSchema.parse(await parseJsonBody(request));

    const user = await prisma.user.findUnique({ where: { email } });

    if (!user || !user.active) {
      throw new HttpError(
        401,
        "INVALID_CREDENTIALS",
        "E-mail ou senha inválidos.",
      );
    }

    const passwordMatches = await verifyPassword(password, user.passwordHash);

    if (!passwordMatches) {
      throw new HttpError(
        401,
        "INVALID_CREDENTIALS",
        "E-mail ou senha inválidos.",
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
      accessToken: tokens.accessToken,
      expiresIn: tokens.accessMaxAge,
    });

    setAuthCookies(response, tokens);

    return response;
  } catch (error) {
    return handleApiError(error);
  }
}
