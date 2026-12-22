import { NextResponse, type NextRequest } from "next/server";

import { setAuthCookies } from "@/lib/auth/cookies";
import { hashPassword, verifyPassword } from "@/lib/auth/password";
import { requireApiUser } from "@/lib/auth/session";
import { createTokenPair } from "@/lib/auth/tokens";
import { handleApiError, HttpError, parseJsonBody } from "@/lib/http";
import { prisma } from "@/lib/prisma";
import { changePasswordSchema } from "@/lib/validations/auth";

export async function PATCH(request: NextRequest) {
  try {
    const auth = await requireApiUser(request);
    const { currentPassword, newPassword } = changePasswordSchema.parse(
      await parseJsonBody(request),
    );

    const user = await prisma.user.findUnique({ where: { id: auth.id } });

    if (!user || !user.active) {
      throw new HttpError(401, "UNAUTHORIZED", "Sessão inválida.");
    }

    const passwordMatches = await verifyPassword(
      currentPassword,
      user.passwordHash,
    );

    if (!passwordMatches) {
      throw new HttpError(
        400,
        "INVALID_PASSWORD",
        "Senha atual incorreta.",
      );
    }

    const passwordHash = await hashPassword(newPassword);

    const updated = await prisma.user.update({
      where: { id: user.id },
      data: {
        passwordHash,
        tokenVersion: { increment: 1 },
      },
    });

    const tokens = await createTokenPair({
      id: updated.id,
      name: updated.name,
      email: updated.email,
      role: updated.role,
      professorId: updated.professorId,
      tokenVersion: updated.tokenVersion,
    });

    const response = NextResponse.json({
      ok: true,
      accessToken: tokens.accessToken,
      expiresIn: tokens.accessMaxAge,
    });

    setAuthCookies(response, tokens);

    return response;
  } catch (error) {
    return handleApiError(error);
  }
}
