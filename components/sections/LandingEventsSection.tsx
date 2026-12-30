import LandingEventCards from "@/components/sections/LandingEventCards"
import { findPublicEvents } from "@/lib/events"

/** Próximos primeiro; sem eventos publicados, a seção não existe. */
export default async function LandingEventsSection() {
  const events = await findPublicEvents().catch((error) => {
    console.error("[landing] Falha ao ler os eventos:", error)
    return []
  })
  if (events.length === 0) return null

  return (
    <LandingEventCards
      events={events.slice(0, 6).map(({ id, title, startTime }) => ({ id, title, startTime }))}
    />
  )
}
