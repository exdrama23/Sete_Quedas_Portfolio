import { NextResponse, type NextRequest } from "next/server"

import { ensureRole, requireApiUser } from "@/lib/auth/session"
import { findOwnedEvent } from "@/lib/events"
import { handleApiError } from "@/lib/http"
import { prisma } from "@/lib/prisma"

type RouteContext = { params: Promise<{ id: string; rsvpId: string }> }

export async function DELETE(request: NextRequest, { params }: RouteContext) {
  try {
    const auth = await requireApiUser(request)
    ensureRole(auth, ["PROFESSOR"])
    const { id, rsvpId } = await params
    const event = await findOwnedEvent(auth.id, id)

    await prisma.eventRsvp.deleteMany({ where: { id: rsvpId, eventId: event.id } })

    return NextResponse.json({ ok: true })
  } catch (error) {
    return handleApiError(error)
  }
}
