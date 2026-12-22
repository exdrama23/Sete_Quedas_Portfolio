"use client"

import { useEffect, useMemo, useState } from "react"
import { AnimatePresence, motion } from "framer-motion"
import { CalendarDays, Check, MapPin, Users, X } from "lucide-react"

import ReadingMorphCard from "@/components/ui/reading-morph-card"
import {
  readMyRsvps,
  readRsvps,
  rsvpCounts,
  writeMyRsvps,
  writeRsvps,
  type EventItem,
} from "@/lib/site-content"
import { useSiteEvents, useSiteRsvps } from "@/lib/use-site-content"

const MONTHS = ["jan", "fev", "mar", "abr", "mai", "jun", "jul", "ago", "set", "out", "nov", "dez"]

const parseDate = (s: string) => new Date(`${s}T12:00:00`)
const fmtShort = (s: string) => {
  if (!s) return "—"
  const d = parseDate(s)
  return `${String(d.getDate()).padStart(2, "0")} ${MONTHS[d.getMonth()]}`
}
const fmtLong = (s: string) => {
  if (!s) return "Data a definir"
  const d = parseDate(s)
  const week = ["domingo", "segunda", "terça", "quarta", "quinta", "sexta", "sábado"][d.getDay()]
  return `${week}, ${String(d.getDate()).padStart(2, "0")} de ${MONTHS[d.getMonth()]}. ${d.getFullYear()}`
}

const uid = () => Math.random().toString(36).slice(2, 9)

export default function EventsSection() {
  const events = useSiteEvents()
  const rsvps = useSiteRsvps()
  const counts = useMemo(() => rsvpCounts(rsvps), [rsvps])

  const [myRsvps, setMyRsvps] = useState<Record<string, string>>({})
  const [active, setActive] = useState<EventItem | null>(null)
  const [name, setName] = useState("")
  const [toast, setToast] = useState<string | null>(null)

  useEffect(() => {
    setMyRsvps(readMyRsvps())
  }, [])

  useEffect(() => {
    if (!toast) return
    const t = window.setTimeout(() => setToast(null), 2800)
    return () => window.clearTimeout(t)
  }, [toast])

  const published = useMemo(
    () =>
      events
        .filter((e) => e.published)
        .sort((a, b) => (a.date || "9999").localeCompare(b.date || "9999")),
    [events],
  )

  const openEvent = (event: EventItem) => {
    setActive(event)
    setName(myRsvps[event.id] ?? "")
  }

  const confirm = () => {
    if (!active) return
    const trimmed = name.trim()
    if (!trimmed) return
    const map = readRsvps()
    const list = map[active.id] ?? []
    const already = list.some((a) => a.name.toLowerCase() === trimmed.toLowerCase())
    if (!already) {
      map[active.id] = [...list, { id: uid(), name: trimmed, at: new Date().toISOString() }]
      writeRsvps(map)
    }
    const mine = { ...readMyRsvps(), [active.id]: trimmed }
    writeMyRsvps(mine)
    setMyRsvps(mine)
    setActive(null)
    setToast(already ? "Você já estava inscrito neste evento!" : "Presença confirmada com sucesso!")
  }

  const cancel = () => {
    if (!active) return
    const who = myRsvps[active.id]
    if (who) {
      const map = readRsvps()
      map[active.id] = (map[active.id] ?? []).filter(
        (a) => a.name.toLowerCase() !== who.toLowerCase(),
      )
      writeRsvps(map)
      const mine = { ...readMyRsvps() }
      delete mine[active.id]
      writeMyRsvps(mine)
      setMyRsvps(mine)
    }
    setActive(null)
    setToast("Inscrição cancelada.")
  }

  const activeCount = active ? counts[active.id] ?? 0 : 0
  const activeConfirmed = active ? Boolean(myRsvps[active.id]) : false
  const activeCapacity = active?.capacity ?? 0
  const activeFull = Boolean(active && activeCapacity > 0 && activeCount >= activeCapacity)

  return (
    <section id="eventos" className="relative bg-stone-950 px-4 pb-24 pt-32 sm:px-6 sm:pt-36">
      <div
        className="pointer-events-none absolute inset-x-0 top-0 h-[520px] opacity-40"
        style={{
          background:
            "radial-gradient(60% 60% at 50% 0%, rgba(245,158,11,0.18) 0%, rgba(12,10,9,0) 70%)",
        }}
        aria-hidden="true"
      />

      <div className="relative mx-auto max-w-7xl">
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
          className="mx-auto max-w-2xl text-center"
        >
          <p className="text-xs font-semibold uppercase tracking-[0.35em] text-amber-500">
            Sete Quedas · Agenda
          </p>
          <h1 className="mt-4 font-display text-4xl font-bold tracking-tight text-amber-50 sm:text-6xl">
            Eventos
          </h1>
          <div className="mx-auto mt-5 h-1 w-16 rounded-full bg-amber-500" />
          <p className="mt-6 text-base leading-relaxed text-stone-400">
            Rodas, oficinas e encontros do grupo. Passe o mouse sobre o cartão e confirme sua
            presença — o professor acompanha as inscrições no painel.
          </p>
        </motion.div>

        {published.length === 0 ? (
          <div className="mt-16 rounded-3xl border border-stone-800 bg-stone-900/60 px-6 py-20 text-center text-stone-400">
            Nenhum evento publicado no momento. Volte em breve.
          </div>
        ) : (
          <div className="mt-14 grid gap-8 sm:grid-cols-2 xl:grid-cols-3">
            {published.map((event, i) => {
              const count = counts[event.id] ?? 0
              const confirmed = Boolean(myRsvps[event.id])
              const spots = event.capacity ? Math.max(event.capacity - count, 0) : null
              return (
                <motion.div
                  key={event.id}
                  initial={{ opacity: 0, y: 28 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.6, delay: i * 0.08, ease: [0.22, 1, 0.36, 1] }}
                  className="mx-auto w-full max-w-[480px]"
                >
                  <ReadingMorphCard
                    title={event.title}
                    author={`${fmtShort(event.date)} · ${event.time} · ${event.location.split("·")[0].trim()}`}
                    synopsis={event.description}
                    stats={[
                      { value: String(count), label: "Inscritos" },
                      { value: spots === null ? "∞" : String(spots), label: "Vagas" },
                      { value: fmtShort(event.date), label: "Data" },
                      { value: event.time, label: "Horário", restOnly: true },
                    ]}
                    scenes={[{ src: event.image, alt: event.title }]}
                    resumeLabel={confirmed ? "Presença confirmada" : "Confirmar presença"}
                    onResume={() => openEvent(event)}
                    width="100%"
                    height="520px"
                  />
                </motion.div>
              )
            })}
          </div>
        )}

        <p className="mt-12 text-center text-xs text-stone-500">
          Demonstração sem backend: as inscrições ficam salvas neste navegador (localStorage).
        </p>
      </div>

      <AnimatePresence>
        {active && (
          <motion.div
            className="fixed inset-0 z-[90] grid place-items-center p-4"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            role="dialog"
            aria-modal="true"
            aria-label={`Inscrição em ${active.title}`}
          >
            <button
              type="button"
              aria-label="Fechar"
              onClick={() => setActive(null)}
              className="absolute inset-0 cursor-default bg-black/70 backdrop-blur-sm"
            />
            <motion.div
              initial={{ opacity: 0, y: 18, scale: 0.97 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 10, scale: 0.98 }}
              transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
              className="relative w-full max-w-md overflow-hidden rounded-3xl border border-stone-800 bg-stone-900 shadow-2xl"
            >
              <div className="relative h-40 overflow-hidden">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={active.image} alt="" decoding="async" className="h-full w-full object-cover" />
                <div className="absolute inset-0 bg-gradient-to-t from-stone-900 via-stone-900/40 to-transparent" />
                <button
                  type="button"
                  onClick={() => setActive(null)}
                  aria-label="Fechar"
                  className="absolute right-3 top-3 grid size-9 place-items-center rounded-full bg-black/50 text-white backdrop-blur transition-colors hover:bg-black/70"
                >
                  <X className="size-4" />
                </button>
              </div>

              <div className="p-5 sm:p-6">
                <h2 className="font-display text-2xl font-bold leading-tight text-amber-50">
                  {active.title}
                </h2>
                <div className="mt-3 grid gap-2 text-sm text-stone-400">
                  <p className="flex items-center gap-2">
                    <CalendarDays className="size-4 text-amber-500" /> {fmtLong(active.date)} · {active.time}
                  </p>
                  <p className="flex items-center gap-2">
                    <MapPin className="size-4 text-amber-500" /> {active.location}
                  </p>
                  <p className="flex items-center gap-2">
                    <Users className="size-4 text-amber-500" /> {activeCount} inscritos
                    {activeCapacity > 0 ? ` de ${activeCapacity} vagas` : ""}
                  </p>
                </div>

                {activeFull && !activeConfirmed ? (
                  <p className="mt-5 rounded-xl border border-rose-500/30 bg-rose-500/10 px-4 py-3 text-sm text-rose-300">
                    As vagas para este evento estão esgotadas.
                  </p>
                ) : activeConfirmed ? (
                  <div className="mt-5 rounded-xl border border-emerald-500/30 bg-emerald-500/10 px-4 py-3 text-sm text-emerald-300">
                    <p className="flex items-center gap-2 font-medium">
                      <Check className="size-4" /> Presença confirmada como {myRsvps[active.id]}.
                    </p>
                  </div>
                ) : (
                  <label className="mt-5 grid gap-1.5 text-xs font-medium uppercase tracking-wide text-stone-400">
                    Seu nome
                    <input
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      onKeyDown={(e) => e.key === "Enter" && confirm()}
                      placeholder="Como devemos chamar você?"
                      autoFocus
                      className="h-11 rounded-xl border border-stone-700 bg-stone-950/60 px-3 text-sm font-normal normal-case tracking-normal text-stone-100 outline-none transition focus:border-amber-500 focus:ring-2 focus:ring-amber-500/30"
                    />
                  </label>
                )}

                <div className="mt-5 flex gap-2">
                  {activeConfirmed || activeFull ? (
                    <>
                      <button
                        type="button"
                        onClick={() => setActive(null)}
                        className="h-11 flex-1 rounded-full border border-stone-700 text-sm font-semibold text-stone-300 transition-colors hover:border-stone-500"
                      >
                        Fechar
                      </button>
                      {activeConfirmed && (
                        <button
                          type="button"
                          onClick={cancel}
                          className="h-11 flex-1 rounded-full border border-rose-500/40 text-sm font-semibold text-rose-300 transition-colors hover:bg-rose-500/10"
                        >
                          Cancelar inscrição
                        </button>
                      )}
                    </>
                  ) : (
                    <>
                      <button
                        type="button"
                        onClick={() => setActive(null)}
                        className="h-11 flex-1 rounded-full border border-stone-700 text-sm font-semibold text-stone-300 transition-colors hover:border-stone-500"
                      >
                        Cancelar
                      </button>
                      <button
                        type="button"
                        onClick={confirm}
                        disabled={!name.trim()}
                        className="h-11 flex-[1.4] rounded-full bg-amber-500 text-sm font-bold text-stone-950 transition-transform hover:scale-[1.02] disabled:cursor-not-allowed disabled:opacity-40"
                      >
                        Confirmar presença
                      </button>
                    </>
                  )}
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      <div aria-live="polite" className="pointer-events-none fixed inset-x-0 bottom-6 z-[95] flex justify-center px-4">
        <AnimatePresence>
          {toast && (
            <motion.p
              initial={{ opacity: 0, y: 16, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 8 }}
              className="rounded-full border border-amber-500/40 bg-amber-500 px-5 py-2.5 text-sm font-semibold text-stone-950 shadow-xl"
            >
              {toast}
            </motion.p>
          )}
        </AnimatePresence>
      </div>
    </section>
  )
}
