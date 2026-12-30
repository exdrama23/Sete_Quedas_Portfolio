"use client"

import Link from "next/link"
import { motion } from "framer-motion"

import { formatEventDate, formatEventTime, type PublicEventDTO } from "@/lib/event-types"

export default function LandingEventCards({ events }: { events: Pick<PublicEventDTO, "id" | "title" | "startTime">[] }) {
  return (
    <section id="eventos-da-casa" className="bg-stone-50 px-4 py-24 text-stone-900 sm:px-6 md:py-28">
      <div className="mx-auto max-w-5xl">
        <h2 className="text-center font-serif text-5xl font-medium tracking-tight md:text-7xl">Eventos</h2>

        <ul className="mt-12 flex flex-wrap justify-center gap-4">
          {events.map((event, index) => (
            <motion.li
              key={event.id}
              className="w-full motion-reduce:!transform-none motion-reduce:!opacity-100 sm:w-[calc(50%-0.5rem)] lg:w-[calc(33.333%-0.7rem)]"
              initial={{ opacity: 0, y: 32 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.6 }}
              transition={{ delay: (index % 3) * 0.18, duration: 0.5 }}
            >
              <Link
                href="/eventos"
                className="flex h-full flex-col rounded-md border border-stone-200 border-t-4 border-t-amber-600 bg-white p-6 transition hover:shadow-lg hover:shadow-amber-600/20 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-600"
              >
                <time dateTime={event.startTime} className="text-xs font-bold uppercase tracking-widest text-amber-700">
                  {formatEventDate(event.startTime, { day: "2-digit", month: "long", year: "numeric" })} · {formatEventTime(event.startTime)}
                </time>
                <h3 className="mt-3 break-words font-serif text-2xl font-medium">{event.title}</h3>
              </Link>
            </motion.li>
          ))}
        </ul>
      </div>
    </section>
  )
}
