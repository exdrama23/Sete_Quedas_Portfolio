import MotionProvider from "@/components/providers/MotionProvider"
import Navigation from "@/components/ui/Navigation"
import CalendarioSection from "@/components/sections/CalendarioSection"
import { requirePageUser } from "@/lib/auth/session"
import type { CalendarEventDTO } from "@/lib/event-types"
import { prisma } from "@/lib/prisma"
import { toEventResponse } from "@/lib/serializers"

export const metadata = {
  title: "Agenda de Aulas | Capoeira Sete Quedas",
}

export default async function CalendarioPage() {
  const user = await requirePageUser()

  const professorId =
    user.role === "PROFESSOR" ? user.id : user.professorId

  const events = professorId
    ? await prisma.classEvent.findMany({
        where: { professorId },
        orderBy: { startTime: "asc" },
      })
    : []

  const initialEvents = events.map(toEventResponse) as CalendarEventDTO[]

  return (
    <MotionProvider>
      <Navigation />
      <CalendarioSection
        initialEvents={initialEvents}
        canManage={user.role === "PROFESSOR"}
      />
      <footer className="bg-stone-950 px-6 py-12 text-center text-sm text-stone-500">
        <p>&copy; {new Date().getFullYear()} Capoeira Angola. Feito com axe.</p>
      </footer>
    </MotionProvider>
  )
}
