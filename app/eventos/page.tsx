import type { Metadata } from "next"

import MotionProvider from "@/components/providers/MotionProvider"
import Navigation from "@/components/ui/Navigation"
import EventsSection from "@/components/sections/EventsSection"

export const metadata: Metadata = {
  title: "Eventos — Capoeira Sete Quedas",
  description:
    "Rodas, oficinas e encontros do grupo Sete Quedas. Confirme sua presença nos próximos eventos.",
}

export default function EventosPage() {
  return (
    <MotionProvider>
      <Navigation />
      <EventsSection />
      <footer className="bg-stone-950 px-6 py-12 text-center text-sm text-stone-500">
        <p>&copy; {new Date().getFullYear()} Capoeira Angola. Feito com axe.</p>
      </footer>
    </MotionProvider>
  )
}
