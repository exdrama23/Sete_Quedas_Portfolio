import { NextResponse, type NextRequest } from "next/server";

import { ensureRole, requireApiUser } from "@/lib/auth/session";
import { handleApiError, HttpError, parseJsonBody } from "@/lib/http";
import { prisma } from "@/lib/prisma";
import { toEventResponse } from "@/lib/serializers";
import { eventInputSchema } from "@/lib/validations/event";

type RouteContext = { params: Promise<{ id: string }> };

async function findOwnedEvent(professorId: string, eventId: string) {
  const event = await prisma.classEvent.findFirst({
    where: { id: eventId, professorId },
  });

  if (!event) {
    throw new HttpError(404, "EVENT_NOT_FOUND", "Aula não encontrada.");
  }

  return event;
}

export async function PATCH(request: NextRequest, { params }: RouteContext) {
  try {
    const auth = await requireApiUser(request);
    ensureRole(auth, ["PROFESSOR"]);

    const { id } = await params;
    const existing = await findOwnedEvent(auth.id, id);
    const data = eventInputSchema.parse(await parseJsonBody(request));

    const event = await prisma.classEvent.update({
      where: { id: existing.id },
      data: {
        title: data.title,
        description: data.description,
        startTime: data.startTime,
        endTime: data.endTime,
        color: data.color,
        category: data.category,
        tags: data.tags,
      },
    });

    return NextResponse.json({ event: toEventResponse(event) });
  } catch (error) {
    return handleApiError(error);
  }
}

export async function DELETE(request: NextRequest, { params }: RouteContext) {
  try {
    const auth = await requireApiUser(request);
    ensureRole(auth, ["PROFESSOR"]);

    const { id } = await params;
    const event = await findOwnedEvent(auth.id, id);

    await prisma.classEvent.delete({ where: { id: event.id } });

    return NextResponse.json({ ok: true, id: event.id });
  } catch (error) {
    return handleApiError(error);
  }
}
