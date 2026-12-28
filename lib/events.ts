import type { PublicEventDTO } from "@/lib/event-types"
import { HttpError } from "@/lib/http"
import { prisma } from "@/lib/prisma"
import { toEventImages } from "@/lib/serializers"

export const PUBLIC_EVENT_WHERE = {
  kind: "EVENTO",
  published: true,
  professor: { role: "PROFESSOR", active: true },
} as const

export const WITH_SIGNUPS = { _count: { select: { rsvps: true } } } as const

async function queryPublicEvents(id?: string): Promise<PublicEventDTO[]> {
  const events = await prisma.classEvent.findMany({
    where: { ...PUBLIC_EVENT_WHERE, id },
    include: WITH_SIGNUPS,
    orderBy: { startTime: "asc" },
  })

  return events.map((event) => ({
    id: event.id,
    title: event.title,
    description: event.description,
    startTime: event.startTime.toISOString(),
    location: event.location,
    images: toEventImages(event.images).map((image) => image.url),
    capacity: event.capacity,
    signups: event._count.rsvps,
  }))
}

/** Próximos primeiro; encerrados no fim, do mais recente ao mais antigo. */
export async function findPublicEvents() {
  const events = await queryPublicEvents()
  const now = new Date().toISOString()
  return [
    ...events.filter((event) => event.startTime > now),
    ...events.filter((event) => event.startTime <= now).reverse(),
  ]
}

export async function findPublicEvent(id: string): Promise<PublicEventDTO | null> {
  return (await queryPublicEvents(id))[0] ?? null
}

export async function findOwnedEvent(professorId: string, eventId: string) {
  const event = await prisma.classEvent.findFirst({
    where: { id: eventId, professorId },
  })

  if (!event) {
    throw new HttpError(404, "EVENT_NOT_FOUND", "Aula não encontrada.")
  }

  return event
}
