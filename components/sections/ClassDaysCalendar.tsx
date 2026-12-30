"use client"

import { useRef, useState } from "react"
import Link from "next/link"
import { motion, useInView } from "framer-motion"
import { ChevronLeft, ChevronRight } from "lucide-react"

/** Atraso, em segundos, entre um quadradinho e o próximo. */
const STEP = 0.035
const WEEKDAYS = ["Dom", "Seg", "Ter", "Qua", "Qui", "Sex", "Sáb"]

const format = (date: Date, options: Intl.DateTimeFormatOptions) =>
  new Intl.DateTimeFormat("pt-BR", { timeZone: "UTC", ...options }).format(date)

const arrow =
  "flex size-11 items-center justify-center rounded-full border border-stone-300 text-stone-700 transition hover:border-amber-600 hover:text-amber-700 disabled:pointer-events-none disabled:opacity-30"

export default function ClassDaysCalendar({ today, days, range }: { today: string; days: string[]; range: number }) {
  const [offset, setOffset] = useState(0)
  const gridRef = useRef<HTMLDivElement>(null)
  const seen = useInView(gridRef, { once: true, amount: 0.6 })

  const [year, month] = today.split("-").map(Number)
  const first = new Date(Date.UTC(year, month - 1 + offset, 1))
  const prefix = first.toISOString().slice(0, 7)
  const length = new Date(Date.UTC(first.getUTCFullYear(), first.getUTCMonth() + 1, 0)).getUTCDate()
  const classDays = days.filter((day) => day.startsWith(prefix)).sort()

  return (
    <section id="dias-de-aula" className="bg-gradient-to-b from-[#EBEBE8] to-stone-50 px-4 py-24 text-stone-900 sm:px-6 md:py-28">
      <div className="mx-auto max-w-3xl">
        <div className="text-center">
          <h2 className="font-serif text-5xl font-medium tracking-tight md:text-7xl">Dias de aula</h2>
          <p className="mt-4 text-lg text-stone-600">Os dias em destaque têm treino. Toque em um deles para ver a agenda.</p>
        </div>

        <div className="mt-10 flex items-center justify-between gap-4">
          <button type="button" className={arrow} aria-label="Mês anterior" disabled={offset <= -range} onClick={() => setOffset(offset - 1)}>
            <ChevronLeft className="size-5" />
          </button>
          <p aria-live="polite" className="font-serif text-2xl font-bold first-letter:uppercase">
            {format(first, { month: "long", year: "numeric" })}
          </p>
          <button type="button" className={arrow} aria-label="Próximo mês" disabled={offset >= range} onClick={() => setOffset(offset + 1)}>
            <ChevronRight className="size-5" />
          </button>
        </div>

        <div ref={gridRef} className="mt-6 grid grid-cols-7 gap-1 text-center sm:gap-2">
          {WEEKDAYS.map((weekday) => (
            <span key={weekday} className="pb-1 text-xs font-bold uppercase tracking-wider text-stone-500">
              {weekday}
            </span>
          ))}
          {Array.from({ length: first.getUTCDay() }, (_, index) => (
            <span key={`blank-${index}`} />
          ))}
          {Array.from({ length }, (_, index) => {
            const day = `${prefix}-${String(index + 1).padStart(2, "0")}`
            const order = classDays.indexOf(day)
            const ring = day === today ? "ring-2 ring-stone-900" : ""
            const cell = `relative flex aspect-square items-center justify-center rounded-md text-sm font-semibold sm:text-lg ${ring}`

            // Os quadradinhos entram um a um; só depois os dias de aula acendem.
            const enter = {
              className: "motion-reduce:!transform-none motion-reduce:!opacity-100",
              initial: { opacity: 0, scale: 0.6 },
              animate: seen ? { opacity: 1, scale: 1 } : undefined,
              transition: { delay: index * STEP, duration: 0.25 },
            }

            if (order === -1) {
              return (
                <motion.span key={day} {...enter}>
                  <span className={`${cell} bg-white/60 text-stone-500`}>{index + 1}</span>
                </motion.span>
              )
            }

            const transition = { delay: length * STEP + 0.3 + order * 0.14, duration: 0.45 }
            return (
              <motion.div key={day} {...enter}>
                <Link
                  href="/calendario"
                  aria-label={`${format(new Date(`${day}T00:00:00Z`), { day: "numeric", month: "long" })}: dia de aula. Ver agenda`}
                  className={`${cell} bg-white/60 transition-transform hover:scale-105 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-600`}
                >
                  <motion.span
                    aria-hidden
                    className="absolute inset-0 rounded-md bg-amber-600 shadow-lg shadow-amber-600/40 motion-reduce:!transform-none motion-reduce:!opacity-100"
                    initial={{ opacity: 0, scale: 0.4 }}
                    animate={seen ? { opacity: 1, scale: 1 } : undefined}
                    transition={transition}
                  />
                  <motion.span
                    className="relative motion-reduce:!text-white"
                    initial={{ color: "#78716c" }}
                    animate={seen ? { color: "#ffffff" } : undefined}
                    transition={transition}
                  >
                    {index + 1}
                  </motion.span>
                </Link>
              </motion.div>
            )
          })}
        </div>

        {classDays.length === 0 && <p className="mt-6 text-center text-stone-600">Nenhuma aula marcada neste mês.</p>}
      </div>
    </section>
  )
}
