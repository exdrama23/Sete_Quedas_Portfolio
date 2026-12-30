import { NextResponse, type NextRequest } from "next/server";

import { can } from "@/lib/auth/permissions";
import {
  assertArea,
  getEventScope,
  getServerSession,
  loadAccess,
  requireApiUser,
  requireArea,
} from "@/lib/auth/session";
import { WITH_SIGNUPS } from "@/lib/events";
import { handleApiError, parseJsonBody } from "@/lib/http";
import { prisma } from "@/lib/prisma";
import { toEventResponse } from "@/lib/serializers";
import { EVENTO_APPEARANCE, eventCreateSchema } from "@/lib/validations/event";

export async function GET(request: NextRequest) {
  try {
    const hasSession =
      request.headers.has("authorization") ||
      (await getServerSession()) !== null;
    const auth = hasSession ? await requireApiUser(request) : null;
    const access = auth ? await loadAccess(auth) : null;
    const scope = auth ? getEventScope(auth) : null;

    if (auth && !scope) {
      return NextResponse.json({ events: [] });
    }

    const events = await prisma.classEvent.findMany({
      where: {
        ...(scope ?? { professor: { role: "PROFESSOR", active: true } }),
        // rascunho só aparece para quem vê a área dele
        ...(access?.isProfessor
          ? {}
          : {
              OR: [
                { published: true },
                ...(can(access?.permissions, "calendario", "ver") ? [{ kind: "AULA" as const }] : []),
                ...(can(access?.permissions, "eventos", "ver") ? [{ kind: "EVENTO" as const }] : []),
              ],
            }),
      },
      include: WITH_SIGNUPS,
      orderBy: { startTime: "asc" },
    });

    return NextResponse.json({ events: events.map(toEventResponse) });
  } catch (error) {
    return handleApiError(error);
  }
}

export async function POST(request: NextRequest) {
  try {
    const access = await requireArea(request, ["calendario", "eventos"], "editar");

    const data = eventCreateSchema.parse(await parseJsonBody(request));
    assertArea(access, data.kind === "EVENTO" ? "eventos" : "calendario", "editar");

    const event = await prisma.classEvent.create({
      data: {
        title: data.title,
        description: data.description,
        startTime: data.startTime,
        endTime: data.endTime,
        color: data.color,
        category: data.category,
        tags: data.tags,
        kind: data.kind,
        published: data.published,
        location: data.location,
        images: data.images,
        capacity: data.capacity,
        ...(data.kind === "EVENTO" ? EVENTO_APPEARANCE : {}),
        professorId: access.ownerId,
      },
    });

    return NextResponse.json(
      { event: toEventResponse(event) },
      { status: 201 },
    );
  } catch (error) {
    return handleApiError(error);
  }
}
