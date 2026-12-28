import { NextResponse, type NextRequest } from "next/server"

import { consumeAttempt } from "@/lib/auth/rate-limit"
import { PUBLIC_EVENT_WHERE } from "@/lib/events"
import { handleApiError, HttpError, parseJsonBody } from "@/lib/http"
import { prisma } from "@/lib/prisma"
import { rsvpInputSchema } from "@/lib/validations/event"

type RouteContext = { params: Promise<{ id: string }> }

// Público: confirma presença sem conta.
export async function POST(request: NextRequest, { params }: RouteContext) {
  try {
    const { id } = await params
    const { name } = rsvpInputSchema.parse(await parseJsonBody(request))

    const ip =
      request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ||
      request.headers.get("x-real-ip")?.trim() ||
      "unknown"
    if (consumeAttempt(`rsvp|${id}|${ip}`) > 0) {
      throw new HttpError(429, "TOO_MANY_REQUESTS", "Muitas confirmações deste endereço. Tente mais tarde.")
    }

    const signups = await prisma.$transaction(async (tx) => {
      // Trava a linha do evento para duas confirmações não passarem do limite.
      await tx.$queryRaw`SELECT "id" FROM "ClassEvent" WHERE "id" = ${id} FOR UPDATE`
      const event = await tx.classEvent.findFirst({ where: { ...PUBLIC_EVENT_WHERE, id } })
      if (!event) throw new HttpError(404, "EVENT_NOT_FOUND", "Evento não encontrado.")
      if (event.startTime <= new Date()) {
        throw new HttpError(409, "EVENT_STARTED", "Este evento já começou.")
      }
      const count = await tx.eventRsvp.count({ where: { eventId: id } })
      if (event.capacity !== null && count >= event.capacity) {
        throw new HttpError(409, "EVENT_FULL", "As vagas para este evento estão esgotadas.")
      }
      await tx.eventRsvp.create({ data: { eventId: id, name } })
      return count + 1
    })

    return NextResponse.json({ signups }, { status: 201 })
  } catch (error) {
    return handleApiError(error)
  }
}
