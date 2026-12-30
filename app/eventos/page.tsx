import type { Metadata } from "next"
import { connection } from "next/server"

import MotionProvider from "@/components/providers/MotionProvider"
import Navigation from "@/components/ui/Navigation"
import EventsSection from "@/components/sections/EventsSection"
import { findPublicEvents } from "@/lib/events"
import CapoeiraDrawerFooter from "@/components/ui/capoeira-drawer-footer"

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
      <div className="flex min-h-dvh flex-col bg-stone-950">
        <Navigation />
        <EventsSection events={events} />
        <CapoeiraDrawerFooter variant="discreto" />
      </div>
    </MotionProvider>
  )
}
