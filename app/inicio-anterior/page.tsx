import { Fragment, type ReactNode } from "react"
import { connection } from "next/server"

import MotionProvider from "@/components/providers/MotionProvider"
import Navigation from "@/components/ui/Navigation"
import CapoeiraIntro from "@/components/ui/capoeira-intro"
import DeferredSceneCanvas from "@/components/scene/DeferredSceneCanvas"
import HeroSection from "@/components/sections/HeroSection"
import Mestres from "@/components/sections/Mestres"
import CtaSection from "@/components/sections/CtaSection"
import ClassDaysSection from "@/components/sections/ClassDaysSection"
import LandingEventsSection from "@/components/sections/LandingEventsSection"
import LandingGallerySection from "@/components/sections/LandingGallerySection"
import AboutSection from "@/components/sections/Aboult"
import StackedSection from "@/components/ui/ScrollReveal"
// import RecordsSection from "@/components/sections/RecordsSection"
import HorizontalTimeline from "@/components/sections/Timeline"
import { readPublicLanding } from "@/lib/landing"
import type { LandingSectionKey, LandingValues } from "@/lib/landing-sections"
import CapoeiraDrawerFooter from "@/components/ui/capoeira-drawer-footer"

const SECTIONS: Partial<Record<LandingSectionKey, (content: LandingValues, items: LandingValues[]) => ReactNode>> = {
  hero: (content) => (
    <StackedSection>
      <HeroSection content={content} />
    </StackedSection>
  ),
  mestres: (content, items) => <Mestres content={content} items={items} />,
  sobre: (content) => <AboutSection content={content} />,
  // musicas: (content) => <RecordsSection content={content} />,
  musicas: () => null, // seção de músicas desativada por enquanto
  timeline: (_, items) => (
    <>
      <HorizontalTimeline items={items} />
      <ClassDaysSection />
      <LandingEventsSection />
      <LandingGallerySection />
    </>
  ),
  contato: (content) => <CtaSection content={content} />,
  rodape: (content) => <CapoeiraDrawerFooter tagline={content.text.replace(/^Capoeira Angola\.\s*/, "")} />,
}

export default async function Home() {
  await connection()
  const sections = (await readPublicLanding()).filter((s) => s.visible)
  // O hero fica sempre primeiro: StackedSection supõe o topo da página.
  // Contato e rodapé fecham sempre a página.
  const rank = (key: LandingSectionKey) => ({ hero: -1, contato: 1, rodape: 2 } as Partial<Record<LandingSectionKey, number>>)[key] ?? 0
  sections.sort((a, b) => rank(a.key) - rank(b.key))

  return (
    <MotionProvider>
      <CapoeiraIntro />
      <Navigation />
      <DeferredSceneCanvas />
      {sections.map((s) => (
        <Fragment key={s.key}>{SECTIONS[s.key]?.(s.content, s.items)}</Fragment>
      ))}
    </MotionProvider>
  )
}
