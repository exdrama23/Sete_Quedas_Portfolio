import { classEvents } from "@/data/calendar"
import ScrollReveal from "@/components/ui/ScrollReveal"

const cordaColors: Record<string, string> = {
  verde: "bg-corda-verde",
  azul: "bg-corda-azul",
  amarelo: "bg-corda-amarelo",
  vermelho: "bg-corda-vermelho",
  marrom: "bg-corda-marrom",
}

export default function CalendarioSection() {
  return (
    <ScrollReveal id="calendario" className="bg-verde px-6 py-28">
      <div className="mx-auto max-w-5xl">
        <h2
          data-reveal
          data-reveal-type="rise"
          className="font-display text-5xl font-bold tracking-tight text-amber-50"
        >
          Calendario
        </h2>
        <div
          data-reveal
          data-reveal-type="rise"
          className="mt-2 h-1 w-16 rounded-full bg-amber-500"
        />

        <div className="mt-16 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {classEvents.map((event) => (
            <div
              key={`${event.day}-${event.time}`}
              data-reveal
              data-reveal-type="hit"
              className="group relative overflow-hidden rounded-2xl border border-amber-900/30 bg-stone-900/60 shadow-xl shadow-black/20 backdrop-blur-sm transition-all duration-500 hover:shadow-amber-900/20"
            >
              <div
                className={`h-1 w-full ${
                  cordaColors[event.corda] || "bg-amber-700"
                } transition-all duration-500 group-hover:h-1.5`}
              />
              <div className="p-6">
                <div className="flex items-center justify-between">
                  <span className="font-display-italic text-lg italic text-amber-400">
                    {event.day}
                  </span>
                  <span className="text-sm font-medium text-amber-600">
                    {event.time}
                  </span>
                </div>
                <h3 className="mt-3 font-display text-xl font-bold text-amber-50">
                  {event.name}
                </h3>
                <p className="mt-1 text-sm text-stone-400">
                  {event.instructor}
                </p>
                <div className="mt-4 flex items-center gap-2">
                  <div
                    className={`h-2.5 w-2.5 rounded-full ${
                      cordaColors[event.corda] || "bg-amber-700"
                    }`}
                  />
                  <span className="text-xs uppercase tracking-wider text-stone-500">
                    {event.level}
                  </span>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </ScrollReveal>
  )
}
