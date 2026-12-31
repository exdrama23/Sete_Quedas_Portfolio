import Link from "next/link"

import { eventPath, formatEventDate } from "@/lib/event-types"
import { findPublicEvents } from "@/lib/events"

export default async function Eventos() {
  const now = new Date().toISOString()
  const events = (
    await findPublicEvents().catch((error) => {
      console.error("[landing] Falha ao ler os eventos:", error)
      return []
    })
  ).filter((event) => event.startTime > now)

  return (
    <div id="eventos" className="mx-auto max-w-[1180px] px-5 pb-28 pt-20 md:pt-28">
      <h2 data-v3="title" className="mb-6 font-display text-[clamp(2.3rem,6vw,4.9rem)] font-semibold leading-[1.05] tracking-tight">
        Próximos eventos
      </h2>
      {events.length === 0 ? (
        <p className="rounded-2xl border-2 border-dashed border-stone-400 p-8 text-stone-600">[NENHUM EVENTO PUBLICADO POR ENQUANTO]</p>
      ) : (
        <ul className="grid gap-4">
          {events.slice(0, 3).map((event) => (
            <li key={event.id} data-v3="rise">
              <Link href={eventPath(event)} className="grid gap-x-8 gap-y-1 rounded-2xl border-l-[6px] border-amber-500 bg-white px-6 py-7 md:grid-cols-[240px_1fr] md:items-center">
                <time dateTime={event.startTime} className="text-xs font-bold uppercase tracking-wider text-amber-800">
                  {formatEventDate(event.startTime, { day: "2-digit", month: "long", hour: "2-digit", minute: "2-digit" })}
                </time>
                <h3 className="font-display text-2xl md:text-3xl">{event.title}</h3>
              </Link>
            </li>
          ))}
        </ul>
      )}
      {events.length > 3 && (
        <p className="mt-7 text-center">
          <Link href="/eventos" className="inline-block rounded-full bg-amber-500 px-7 py-3.5 text-sm font-bold text-stone-950 hover:bg-amber-400">Ver mais</Link>
        </p>
      )}
    </div>
  )
}
