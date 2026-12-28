import { NextResponse, type NextRequest } from "next/server";

import { ensureRole, requireApiUser } from "@/lib/auth/session";
import { destroyEventImages } from "@/lib/cloudinary";
import { findOwnedEvent, findPublicEvent, WITH_SIGNUPS } from "@/lib/events";
import { handleApiError, HttpError, parseJsonBody } from "@/lib/http";
import { prisma } from "@/lib/prisma";
import { toEventImages, toEventResponse } from "@/lib/serializers";
import { EVENTO_APPEARANCE, eventInputSchema } from "@/lib/validations/event";

type RouteContext = { params: Promise<{ id: string }> };

export async function GET(_request: NextRequest, { params }: RouteContext) {
  try {
    const event = await findPublicEvent((await params).id);
    if (!event) {
      throw new HttpError(404, "EVENT_NOT_FOUND", "Evento não encontrado.");
    }
    return NextResponse.json({ event });
  } catch (error) {
    return handleApiError(error);
  }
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
        published: data.published,
        location: data.location,
        images: data.images,
        capacity: data.capacity,
        ...(existing.kind === "EVENTO" ? EVENTO_APPEARANCE : {}),
      },
      include: WITH_SIGNUPS,
    });

    if (data.images) {
      const kept = new Set(data.images.map((image) => image.publicId));
      await destroyEventImages(
        toEventImages(existing.images).filter((image) => !kept.has(image.publicId)),
      );
    }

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
    await destroyEventImages(toEventImages(event.images));

    return NextResponse.json({ ok: true, id: event.id });
  } catch (error) {
    return handleApiError(error);
  }
}
