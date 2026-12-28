import MotionProvider from "@/components/providers/MotionProvider"
import Navigation from "@/components/ui/Navigation"
import CalendarioSection from "@/components/sections/CalendarioSection"
import { getEventScope, getVerifiedServerSession } from "@/lib/auth/session"
import type { CalendarEventDTO } from "@/lib/event-types"
import { prisma } from "@/lib/prisma"
import { toEventResponse } from "@/lib/serializers"

export const metadata = {
  title: "Agenda de Aulas | Capoeira Sete Quedas",
}

export default async function CalendarioPage() {
  const user = await getVerifiedServerSession()

  const scope = user ? getEventScope(user) : null

  const events =
    !user || scope
      ? await prisma.classEvent.findMany({
          where: {
            ...(scope ?? { professor: { role: "PROFESSOR", active: true } }),
            ...(user?.role === "PROFESSOR" ? {} : { published: true }),
          },
          orderBy: { startTime: "asc" },
        })
      : []

  const initialEvents = events.map(toEventResponse) as CalendarEventDTO[]

  return (
    <MotionProvider>
      <Navigation />
      <CalendarioSection
        initialEvents={initialEvents}
        canManage={false}
      />
      <footer className="bg-stone-950 px-6 py-12 text-center text-sm text-stone-500">
        <p>&copy; {new Date().getFullYear()} Capoeira Angola. Feito com axe.</p>
      </footer>
    </MotionProvider>
  )
}
