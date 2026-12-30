"use client"

import { useCallback, useEffect, useState } from "react"

import type { Say } from "@/components/dashboard/overlays"
import { apiFetch, readApiError } from "@/lib/api-client"
import type { CalendarEventDTO, EventImage, EventRsvpDTO } from "@/lib/event-types"
import { GALLERY_MAX_FILE_BYTES, GALLERY_UPLOAD_TYPES } from "@/lib/gallery-types"

export interface EventValues {
  title: string
  description: string
  startTime: string
  endTime: string
  location: string
  capacity: number | null
  published: boolean
  images: EventImage[]
}

const CONNECTION_ERROR = "Falha de conexão. Tente novamente."

async function call(url: string, method = "GET", body?: unknown) {
  const response = await apiFetch(url, {
    method,
    cache: "no-store",
    ...(body instanceof FormData
      ? { body }
      : body
        ? { headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) }
        : {}),
  }).catch(() => {
    throw new Error(CONNECTION_ERROR)
  })
  if (!response.ok) throw new Error(await readApiError(response))
  return response.json()
}

const toPayload = (event: CalendarEventDTO): EventValues & { color: string; category: string; tags: string[] } => ({
  title: event.title,
  description: event.description,
  startTime: event.startTime,
  endTime: event.endTime,
  location: event.location,
  capacity: event.capacity,
  published: event.published,
  images: event.images,
  color: event.color,
  category: event.category,
  tags: event.tags,
})

/** Calendário e eventos do painel, sempre lidos do banco. */
export function useEventsAdmin(say: Say, enabled: boolean) {
  const [events, setEvents] = useState<CalendarEventDTO[]>([])
  const [loading, setLoading] = useState(true)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const reload = useCallback(
    () =>
      call("/api/eventos")
        .then((data: { events: CalendarEventDTO[] }) => {
          setEvents(data.events)
          setError(null)
        })
        .catch((e: Error) => {
          setError(e.message)
          say(e.message, { error: true })
        })
        .finally(() => setLoading(false)),
    // say só dispara o toast; não precisa recriar a função
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [],
  )

  useEffect(() => {
    if (enabled) void reload()
  }, [reload, enabled])

  const retry = () => {
    setLoading(true)
    setError(null)
    return reload()
  }

  const run = async (task: () => Promise<unknown>, done: string) => {
    setBusy(true)
    try {
      await task()
      await reload()
      say(done)
      return true
    } catch (e) {
      say((e as Error).message, { error: true })
      return false
    } finally {
      setBusy(false)
    }
  }

  const upload = async (file: File): Promise<EventImage> => {
    if (!GALLERY_UPLOAD_TYPES.includes(file.type) || file.size > GALLERY_MAX_FILE_BYTES) {
      throw new Error("Use JPEG, PNG ou WebP de até 10 MB.")
    }
    const body = new FormData()
    body.append("file", file)
    return call("/api/eventos/upload", "POST", body)
  }

  const save = (values: EventValues, files: File[], current?: CalendarEventDTO) =>
    run(async () => {
      const images = [...values.images]
      for (const file of files) images.push(await upload(file))
      await call(current ? `/api/eventos/${current.id}` : "/api/eventos", current ? "PATCH" : "POST", {
        ...(current ? toPayload(current) : { kind: "EVENTO", color: "orange", category: "Livre" }),
        ...values,
        images,
      })
    }, "Evento salvo")

  const create = (body: unknown) => run(() => call("/api/eventos", "POST", body), "Evento adicionado ao calendário")

  const togglePublished = (event: CalendarEventDTO) =>
    run(
      () => call(`/api/eventos/${event.id}`, "PATCH", { ...toPayload(event), published: !event.published }),
      event.published ? "Evento despublicado" : "Evento publicado",
    )

  const remove = (id: string) => run(() => call(`/api/eventos/${id}`, "DELETE"), "Evento removido")

  const listRsvps = async (id: string) =>
    ((await call(`/api/eventos/${id}/inscritos`)) as { rsvps: EventRsvpDTO[] }).rsvps

  const removeRsvp = (eventId: string, rsvpId: string) =>
    run(() => call(`/api/eventos/${eventId}/inscritos/${rsvpId}`, "DELETE"), "Inscrição removida")

  return { events, loading, error, retry, busy, save, create, togglePublished, remove, listRsvps, removeRsvp }
}
