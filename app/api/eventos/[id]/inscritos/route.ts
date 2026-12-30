import { NextResponse, type NextRequest } from "next/server"

import { requireOwnedEvent } from "@/lib/auth/session"
import { handleApiError } from "@/lib/http"
import { prisma } from "@/lib/prisma"

type RouteContext = { params: Promise<{ id: string }> }

export async function GET(request: NextRequest, { params }: RouteContext) {
  try {
    const event = await requireOwnedEvent(request, (await params).id, "ver")

    const rsvps = await prisma.eventRsvp.findMany({
      where: { eventId: event.id },
      select: { id: true, name: true, createdAt: true },
      orderBy: { name: "asc" },
    })

    return NextResponse.json({ rsvps })
  } catch (error) {
    return handleApiError(error)
  }
}
