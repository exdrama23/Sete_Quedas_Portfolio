import { NextResponse, type NextRequest } from "next/server";

import {
  ensureRole,
  getEventScope,
  getServerSession,
  requireApiUser,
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
    const scope = auth ? getEventScope(auth) : null;

    if (auth && !scope) {
      return NextResponse.json({ events: [] });
    }

    const events = await prisma.classEvent.findMany({
      where: {
        ...(scope ?? { professor: { role: "PROFESSOR", active: true } }),
        ...(auth?.role === "PROFESSOR" ? {} : { published: true }),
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
    const auth = await requireApiUser(request);
    ensureRole(auth, ["PROFESSOR"]);

    const data = eventCreateSchema.parse(await parseJsonBody(request));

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
        professorId: auth.id,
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
