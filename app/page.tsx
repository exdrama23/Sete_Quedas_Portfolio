import type { ReactNode } from "react"
import { connection } from "next/server"

import MotionProvider from "@/components/providers/MotionProvider"
import Navigation from "@/components/ui/Navigation"
import CapoeiraIntro from "@/components/ui/capoeira-intro"
import Mestres from "@/components/sections/Mestres"
import LandingGallerySection from "@/components/sections/LandingGallerySection"
import Hero from "@/components/landing-v3/Hero"
import Sobre from "@/components/landing-v3/Sobre"
import Eventos from "@/components/landing-v3/Eventos"
import Depoimentos from "@/components/landing-v3/Depoimentos"
import Contato from "@/components/landing-v3/Contato"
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
          {/* Sem folha: eventos só segue a rolagem, sem cobrir o sobre. */}
          <div className="relative z-10 bg-stone-100 text-stone-900">
            <Eventos />
          </div>
          {/* Só aparece com 80 ou mais fotos visíveis. */}
          <div className="relative z-10">
            <LandingGallerySection />
          </div>
          <Sheet id="depoimentos" className="bg-stone-200 text-stone-900">
            <Depoimentos />
          </Sheet>
          {contato && (
            <Sheet className="overflow-hidden bg-stone-50">
              <Contato content={contato.content} />
            </Sheet>
          )}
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
