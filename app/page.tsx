import type { ReactNode } from "react"
import { connection } from "next/server"

import MotionProvider from "@/components/providers/MotionProvider"
import Navigation from "@/components/ui/Navigation"
import CapoeiraIntro from "@/components/ui/capoeira-intro"
import Mestres from "@/components/sections/Mestres"
import LandingGallerySection from "@/components/sections/LandingGallerySection"
import ClassDaysSection from "@/components/sections/ClassDaysSection"
import { ChamadaFinal, Duvidas, Passos, Placeholder } from "@/components/landing-v3/Fechamento"
import Hero from "@/components/landing-v3/Hero"
import Sobre from "@/components/landing-v3/Sobre"
import Eventos from "@/components/landing-v3/Eventos"
import Depoimentos from "@/components/landing-v3/Depoimentos"
import ContatoForm from "@/components/landing-v3/contato-form/App"
import LandingMotion from "@/components/landing-v3/LandingMotion"
import { readPublicLanding } from "@/lib/landing"
import type { LandingSectionKey } from "@/lib/landing-sections"
import CapoeiraDrawerFooter from "@/components/ui/capoeira-drawer-footer"

/** Folha que sobe por cima da anterior. */
function Sheet({ id, className, children }: { id?: string; className: string; children: ReactNode }) {
  return (
    <div id={id} data-v3="sheet" className={`relative z-10 -mt-7 rounded-t-[28px] md:-mt-11 md:rounded-t-[44px] ${className}`}>
      {children}
    </div>
  )
}

// A landing anterior continua em /inicio-anterior.
export default async function Home() {
  await connection()
  const sections = await readPublicLanding()
  const find = (key: LandingSectionKey) => sections.find((s) => s.key === key && s.visible)
  const hero = find("hero")
  const mestres = find("mestres")
  const sobre = find("sobre")
  const contato = find("contato")
  const rodape = find("rodape")

  return (
    <MotionProvider>
      <CapoeiraIntro />
      <Navigation />
      <LandingMotion>
        <main>
          {hero && <Hero content={hero.content} />}
          {mestres && (
            <Sheet className="overflow-hidden bg-white">
              <Mestres content={mestres.content} items={mestres.items} />
            </Sheet>
          )}
          {sobre && (
            <Sheet id="sobre" className="bg-stone-950 shadow-[0_-24px_60px_rgba(0,0,0,0.35)]">
              <Sobre content={sobre.content} />
            </Sheet>
          )}
          <Sheet className="bg-stone-100 text-stone-900 shadow-[0_-24px_60px_rgba(0,0,0,0.35)]">
            <Eventos />
          </Sheet>
          {/* O calendário é o mesmo da landing anterior; aqui só troca fundo e fonte. */}
          <Sheet id="dias" className="overflow-hidden bg-stone-100 pb-16 text-center text-stone-900 [&>section]:bg-none [&>section]:pb-8 [&_[class*='bg-white/60']]:bg-white [&_h2]:font-display [&_h2]:font-semibold">
            <ClassDaysSection />
            <p className="px-5 text-stone-600">
              Horários: <Placeholder>HORÁRIOS DAS AULAS</Placeholder>
            </p>
          </Sheet>
          {/* Só aparece com 80 ou mais fotos visíveis. */}
          <div className="relative z-10">
            <LandingGallerySection />
          </div>
          <Sheet id="depoimentos" className="bg-stone-100 text-stone-900">
            <Depoimentos />
          </Sheet>
          {/* acima da folha do contato, para o último passo poder descer até a divisa */}
          <Sheet id="passos" className="z-20! bg-stone-100 text-stone-900">
            <Passos />
          </Sheet>
          {contato && (
            <Sheet className="bg-stone-950">
              {/* Divisa: metade na cor dos passos, metade preta; o último passo para no meio. */}
              <div
                data-v3="split"
                aria-hidden
                className="h-88 rounded-t-[inherit] bg-[linear-gradient(to_bottom,var(--color-stone-100)_50%,var(--color-stone-950)_50%)] motion-reduce:hidden"
              />
              <ContatoForm />
            </Sheet>
          )}
          <Sheet className="bg-stone-200 text-stone-900">
            <Duvidas />
          </Sheet>
          <Sheet className="overflow-hidden bg-stone-950">
            <ChamadaFinal />
          </Sheet>
        </main>
        {rodape && (
          <div className="relative z-10">
            <CapoeiraDrawerFooter tagline={rodape.content.text.replace(/^Capoeira Angola\.\s*/, "")} />
          </div>
        )}
      </LandingMotion>
    </MotionProvider>
  )
}
