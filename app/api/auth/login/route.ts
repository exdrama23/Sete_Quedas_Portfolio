import { NextResponse, type NextRequest } from "next/server";

import { setAuthCookies } from "@/lib/auth/cookies";
import { hashPassword, verifyPassword } from "@/lib/auth/password";
import { consumeAttempt, resetAttempts } from "@/lib/auth/rate-limit";
import { createTokenPair } from "@/lib/auth/tokens";
import { handleApiError, HttpError, jsonError, parseJsonBody } from "@/lib/http";
import { prisma } from "@/lib/prisma";
import { toPublicUser } from "@/lib/serializers";
import { loginSchema } from "@/lib/validations/auth";

const dummyHash = hashPassword("dummy-password");

export async function POST(request: NextRequest) {
  try {
    const { email, password } = loginSchema.parse(await parseJsonBody(request));

    const ip =
      request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ||
      request.headers.get("x-real-ip")?.trim() ||
      "unknown";
    const rateLimitKey = `${email}|${ip}`;
    const retryAfter = consumeAttempt(rateLimitKey);

    if (retryAfter > 0) {
      const limited = jsonError(
        429,
        "RATE_LIMITED",
        "Muitas tentativas de login. Tente novamente mais tarde.",
      );
      limited.headers.set("Retry-After", String(retryAfter));
      return limited;
    }

    const user = await prisma.user.findUnique({
      where: { email },
      include: { accessRole: true },
    });

    const passwordMatches = await verifyPassword(
      password,
      user?.active ? user.passwordHash : await dummyHash,
    );

    if (!user || !user.active || !passwordMatches) {
      throw new HttpError(
        401,
        "INVALID_CREDENTIALS",
        "E-mail ou senha inválidos.",
      );
    }

    resetAttempts(rateLimitKey);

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
