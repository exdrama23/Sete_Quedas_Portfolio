import ClassDaysCalendar from "@/components/sections/ClassDaysCalendar"
import { toEventInputs } from "@/lib/event-types"
import { prisma } from "@/lib/prisma"

/** Meses navegáveis para cada lado do atual. */
const RANGE = 12

/** Só os dias (sem título, local etc.) das aulas publicadas saem do servidor. */
async function readClassDays(from: Date, to: Date) {
  try {
    const events = await prisma.classEvent.findMany({
      where: {
        kind: "AULA",
        published: true,
        professor: { role: "PROFESSOR", active: true },
        startTime: { gte: from, lt: to },
      },
      select: { startTime: true },
    })
    return [...new Set(events.map((event) => toEventInputs(event.startTime.toISOString()).date))]
  } catch (error) {
    console.error("[landing] Falha ao ler os dias de aula:", error)
    return []
  }
}

export default async function ClassDaysSection() {
  const today = toEventInputs(new Date().toISOString()).date
  const [year, month] = today.split("-").map(Number)
  const days = await readClassDays(
    new Date(Date.UTC(year, month - 1 - RANGE, 1)),
    new Date(Date.UTC(year, month + RANGE, 1)),
  )

  return <ClassDaysCalendar today={today} days={days} range={RANGE} />
}
