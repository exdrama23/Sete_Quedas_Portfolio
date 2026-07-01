import { instruments } from "@/data/instruments"
import ScrollReveal from "@/components/ui/ScrollReveal"

export default function MusicasSection() {
  return (
    <ScrollReveal className="bg-gradient-to-br from-stone-900 to-stone-950 px-6 py-28">
      <div className="mx-auto max-w-5xl">
        <h2
          data-reveal
          data-reveal-type="rise"
          className="font-display text-5xl font-bold tracking-tight text-amber-50"
        >
          Musicas
        </h2>
        <div
          data-reveal
          data-reveal-type="rise"
          className="mt-2 h-1 w-16 rounded-full bg-amber-600"
        />

        <div className="mt-16 grid gap-12 md:grid-cols-2">
          {instruments.map((inst, i) => (
            <div
              key={inst.name}
              data-reveal
              data-reveal-type="lateral"
              className={`group relative overflow-hidden rounded-2xl border border-stone-700/60 bg-stone-800/40 p-8 shadow-2xl shadow-black/30 transition-all duration-500 hover:border-amber-700/60`}
            >
              <div className="pointer-events-none absolute -right-8 -top-8 h-32 w-32 rounded-full bg-amber-600/5 blur-2xl transition-all duration-700 group-hover:bg-amber-600/10" />
              <div className="relative">
                <div className="flex items-center justify-between">
                  <h3 className="font-display text-2xl font-bold tracking-tight text-amber-200">
                    {inst.name}
                  </h3>
                  <span className="rounded-full bg-amber-900/60 px-3 py-1 font-display-italic text-xs italic text-amber-400">
                    {inst.role}
                  </span>
                </div>
                <div className="mt-6 h-px w-full bg-gradient-to-r from-amber-700/40 via-amber-600/20 to-transparent" />
                <p className="mt-6 leading-relaxed text-stone-400">
                  {inst.description}
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </ScrollReveal>
  )
}
