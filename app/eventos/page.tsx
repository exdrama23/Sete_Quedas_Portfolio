import type { Metadata } from "next"
import { connection } from "next/server"

import MotionProvider from "@/components/providers/MotionProvider"
import Navigation from "@/components/ui/Navigation"
import EventsSection from "@/components/sections/EventsSection"
import { findPublicEvents } from "@/lib/events"

export const metadata: Metadata = {
  title: "Eventos — Capoeira Sete Quedas",
  description:
    "Rodas, oficinas e encontros do grupo Sete Quedas. Confirme sua presença nos próximos eventos.",
}

export default async function EventosPage() {
  await connection()
  const events = await findPublicEvents()

  return (
    <MotionProvider>
      <Navigation />
      <EventsSection events={events} />
      <footer className="bg-stone-950 px-6 py-12 text-center text-sm text-stone-500">
        <p>&copy; {new Date().getFullYear()} Capoeira Angola. Feito com axe.</p>
      </footer>
    </MotionProvider>
  )
}
