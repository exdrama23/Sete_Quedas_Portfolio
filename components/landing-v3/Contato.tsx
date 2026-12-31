import CtaSection from "@/components/sections/CtaSection"
import type { LandingValues } from "@/lib/landing-sections"

const MAP_QUERY = "Conjunto Marcos Freire II, Nossa Senhora do Socorro - SE"

/** Formulário atual do site + mapa. */
export default function Contato({ content }: { content: LandingValues }) {
  return (
    <div className="bg-stone-50 pb-16 text-stone-900 [&>section]:pb-10">
      <CtaSection content={content} />
      <div data-v3="rise" className="mx-auto max-w-5xl px-4 sm:px-6">
        <iframe
          title="Mapa do local de treino (aproximado)"
          src={`https://www.google.com/maps?q=${encodeURIComponent(MAP_QUERY)}&z=15&output=embed`}
          loading="lazy"
          referrerPolicy="no-referrer-when-downgrade"
          className="h-[clamp(320px,60vh,480px)] w-full rounded-3xl border-0"
        />
        <p className="mt-3 text-sm text-stone-600">Localização aproximada. [ENDEREÇO DO LOCAL]</p>
      </div>
    </div>
  )
}
