import { NextResponse, type NextRequest } from "next/server";

import {
  ensureRole,
  getEventScope,
  requireApiUser,
} from "@/lib/auth/session";
import { handleApiError, parseJsonBody } from "@/lib/http";
import { prisma } from "@/lib/prisma";
import { toEventResponse } from "@/lib/serializers";
import { eventInputSchema } from "@/lib/validations/event";

export async function GET(request: NextRequest) {
  try {
    const auth = await requireApiUser(request);
    const scope = getEventScope(auth);

    if (!scope) {
      return NextResponse.json({ events: [] });
    }

    const events = await prisma.classEvent.findMany({
      where: { professorId: scope.professorId },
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

    const data = eventInputSchema.parse(await parseJsonBody(request));

    const event = await prisma.classEvent.create({
      data: {
        title: data.title,
        description: data.description,
        startTime: data.startTime,
        endTime: data.endTime,
        color: data.color,
        category: data.category,
        tags: data.tags,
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
