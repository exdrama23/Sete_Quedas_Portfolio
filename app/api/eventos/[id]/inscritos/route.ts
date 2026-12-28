import { NextResponse, type NextRequest } from "next/server"

import { ensureRole, requireApiUser } from "@/lib/auth/session"
import { findOwnedEvent } from "@/lib/events"
import { handleApiError } from "@/lib/http"
import { prisma } from "@/lib/prisma"

type RouteContext = { params: Promise<{ id: string }> }

export async function GET(request: NextRequest, { params }: RouteContext) {
  try {
    const auth = await requireApiUser(request)
    ensureRole(auth, ["PROFESSOR"])
    const event = await findOwnedEvent(auth.id, (await params).id)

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
