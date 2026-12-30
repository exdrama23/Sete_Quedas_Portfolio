import { NextResponse, type NextRequest } from "next/server";

import { requireApiUser } from "@/lib/auth/session";
import { handleApiError, HttpError } from "@/lib/http";
import { prisma } from "@/lib/prisma";
import { toPublicUser } from "@/lib/serializers";

export async function GET(request: NextRequest) {
  try {
    const auth = await requireApiUser(request);

    const user = await prisma.user.findUnique({
      where: { id: auth.id },
      include: { accessRole: true },
    });

    if (!user || !user.active) {
      throw new HttpError(401, "UNAUTHORIZED", "Sessão inválida.");
    }

    return NextResponse.json({ user: toPublicUser(user) });
  } catch (error) {
    return handleApiError(error);
  }
}
