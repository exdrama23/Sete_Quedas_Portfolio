"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { motion } from "framer-motion"

import ReadingMorphCard from "@/components/ui/reading-morph-card"
import { eventPath, formatEventDate, formatEventTime, type PublicEventDTO } from "@/lib/event-types"
import { optimizedImage } from "@/lib/image"
import { DEFAULT_LANDING } from "@/lib/site-content"

const fmtShort = (s: string) => formatEventDate(s, { day: "2-digit", month: "2-digit" })

export default function EventsSection({ events }: { events: PublicEventDTO[] }) {
  const router = useRouter()
  const [now] = useState(() => new Date().toISOString())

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

        {events.length === 0 ? (
          <div className="mt-16 rounded-3xl border border-stone-800 bg-stone-900/60 px-6 py-20 text-center text-stone-400">
            Nenhum evento publicado no momento. Volte em breve.
          </div>
        ) : (
          <div className="mt-14 grid gap-8 sm:grid-cols-2 xl:grid-cols-3">
            {events.map((event, i) => {
              const spots = event.capacity === null ? null : Math.max(event.capacity - event.signups, 0)
              const past = event.startTime <= now
              const time = formatEventTime(event.startTime)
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
                    author={[fmtShort(event.startTime), time, event.location.split("·")[0].trim()].filter(Boolean).join(" · ")}
                    synopsis={event.description}
                    stats={[
                      { value: String(event.signups), label: "Inscritos" },
                      { value: past ? "—" : spots === null ? "∞" : String(spots), label: "Vagas" },
                      { value: fmtShort(event.startTime), label: "Data" },
                      { value: time, label: "Horário", restOnly: true },
                    ]}
                    scenes={(event.images.length ? event.images : [DEFAULT_LANDING.heroImage]).map((url) => ({
                      src: optimizedImage(url, 900),
                      alt: event.title,
                    }))}
                    resumeLabel={past ? "Ver evento" : "Confirmar presença"}
                    onResume={() => router.push(eventPath(event))}
                    width="100%"
                    height="520px"
                  />
                </motion.div>
              )
            })}
          </div>
        )}
      </div>
    </section>
  )
}
