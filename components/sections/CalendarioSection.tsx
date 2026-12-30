"use client"

import * as React from "react"
import { motion } from "framer-motion"

import { EventManager, type Event, type EventColor } from "@/components/ui/event-manager"
import { apiFetch, readApiError } from "@/lib/api-client"
import { eventPath, type CalendarEventDTO } from "@/lib/event-types"

function toEvent(dto: CalendarEventDTO): Event {
  return {
    id: dto.id,
    title: dto.title,
    description: dto.description,
    startTime: new Date(dto.startTime),
    endTime: new Date(dto.endTime),
    color: dto.color as EventColor,
    category: dto.category,
    tags: dto.tags,
    href: dto.kind === "EVENTO" && dto.published ? eventPath(dto) : undefined,
  }
}

function sortEvents(list: Event[]): Event[] {
  return [...list].sort((a, b) => a.startTime.getTime() - b.startTime.getTime())
}

interface CalendarioSectionProps {
  initialEvents: CalendarEventDTO[]
  canManage: boolean
}

const CUBIC_BEZIER = [0.22, 1, 0.36, 1] as const
const CATEGORIES = ["Iniciante", "Intermediario", "Avancado", "Livre", "Todos"] as const

export default function CalendarioSection({ initialEvents, canManage }: CalendarioSectionProps) {
  const [events, setEvents] = React.useState<Event[]>(() =>
    sortEvents(initialEvents.map(toEvent)),
  )
  const [error, setError] = React.useState<string | null>(null)

  const handleSave = React.useCallback(
    async (event: Event) => {
      setError(null)
      const exists = events.some((item) => item.id === event.id)
      const payload = {
        title: event.title,
        description: event.description,
        startTime: event.startTime.toISOString(),
        endTime: event.endTime.toISOString(),
        color: event.color,
        category: event.category,
        tags: event.tags,
      }

      const response = await apiFetch(
        exists ? `/api/eventos/${event.id}` : "/api/eventos",
        {
          method: exists ? "PATCH" : "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        },
      )

      if (!response.ok) {
        throw new Error(
          await readApiError(response, "Não foi possível salvar a aula."),
        )
      }

      const data = (await response.json()) as { event: CalendarEventDTO }
      const saved = toEvent(data.event)

      setEvents((previous) =>
        exists
          ? previous.map((item) => (item.id === saved.id ? saved : item))
          : sortEvents([...previous, saved]),
      )
    },
    [events],
  )

  const handleDelete = React.useCallback(async (id: string) => {
    setError(null)

    const response = await apiFetch(`/api/eventos/${id}`, { method: "DELETE" })

    if (!response.ok) {
      throw new Error(
        await readApiError(response, "Não foi possível excluir a aula."),
      )
    }

    setEvents((previous) => previous.filter((item) => item.id !== id))
  }, [])

  return (
    <section className="relative min-h-screen w-full bg-[#09090B] text-stone-200 font-sans overflow-hidden selection:bg-amber-500 selection:text-zinc-900 pt-28 pb-24 px-3 sm:px-6 md:px-12">
      
      {/* brilhos baratos: gradientes no lugar de blur de 120px */}
      <div
        aria-hidden
        className="pointer-events-none absolute right-1/4 top-0 h-[800px] w-[800px]"
        style={{
          background:
            "radial-gradient(circle at center, rgba(245,158,11,0.10), transparent 65%)",
        }}
      />
      <div
        aria-hidden
        className="pointer-events-none absolute bottom-0 left-0 h-[600px] w-[600px]"
        style={{
          background:
            "radial-gradient(circle at center, rgba(249,115,22,0.08), transparent 65%)",
        }}
      />

      <div className="mx-auto max-w-[1400px] relative z-10 flex flex-col gap-10">

        <div className="flex flex-col gap-6">

          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
            <motion.h2
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.8, ease: CUBIC_BEZIER, delay: 0.1 }}
              className="text-5xl md:text-[4.5rem] leading-[0.9] tracking-tighter font-medium text-stone-100"
            >
              Agenda de
              <br />
              <span className="text-amber-400">Aulas</span>
            </motion.h2>

            <motion.p
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.8, ease: CUBIC_BEZIER, delay: 0.2 }}
              className="max-w-[520px] text-sm md:text-[15px] leading-relaxed text-stone-400"
            >
              {canManage
                ? "Gerencie a agenda do seu grupo. Crie, edite e visualize aulas por mês, semana, dia ou em lista. "
                : "Acompanhe a agenda de aulas do seu grupo por mês, semana, dia ou em lista. "}
              <span className="text-stone-300">As cores representam a corda</span> verde, azul, amarela, vermelha e marrom.
            </motion.p>
          </div>

        </div>

        {error && (
          <p
            role="alert"
            className="rounded-lg border border-red-500/20 bg-red-500/10 px-4 py-3 text-sm text-red-300"
          >
            {error}
          </p>
        )}

        <motion.div
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.8, ease: CUBIC_BEZIER, delay: 0.25 }}
          className="rounded-2xl border border-white/10 bg-[#121214] shadow-2xl shadow-black/50 p-3 sm:p-4 md:p-6 lg:p-8"
        >
          <EventManager
            events={events}
            onSave={handleSave}
            onDelete={handleDelete}
            canManage={canManage}
            initialDate={new Date()}
            categories={[...CATEGORIES]}
            className=""
          />
        </motion.div>

        <motion.p
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6, delay: 0.4 }}
          className="text-center text-xs text-stone-600"
        >
          {canManage
            ? "Como professor, você pode criar, editar e excluir aulas. As alterações ficam disponíveis para os alunos do seu grupo."
            : "A agenda é somente leitura para alunos. Fale com seu professor para alterar as aulas."}
        </motion.p>
      </div>
    </section>
  )
}
