import { NextResponse, type NextRequest } from "next/server"

import { requireOwnedEvent } from "@/lib/auth/session"
import { handleApiError } from "@/lib/http"
import { prisma } from "@/lib/prisma"

type RouteContext = { params: Promise<{ id: string; rsvpId: string }> }

export async function DELETE(request: NextRequest, { params }: RouteContext) {
  try {
    const { id, rsvpId } = await params
    const event = await requireOwnedEvent(request, id, "editar")

    await prisma.eventRsvp.deleteMany({ where: { id: rsvpId, eventId: event.id } })

    return NextResponse.json({ ok: true })
  } catch (error) {
    return handleApiError(error)
  }
}
