import { Fragment, type ReactNode } from "react"
import { connection } from "next/server"

import MotionProvider from "@/components/providers/MotionProvider"
import Navigation from "@/components/ui/Navigation"
import DeferredSceneCanvas from "@/components/scene/DeferredSceneCanvas"
import HeroSection from "@/components/sections/HeroSection"
import Mestres from "@/components/sections/Mestres"
import CtaSection from "@/components/sections/CtaSection"
import AboutSection from "@/components/sections/Aboult"
import StackedSection from "@/components/ui/ScrollReveal"
// import RecordsSection from "@/components/sections/RecordsSection"
import HorizontalTimeline from "@/components/sections/Timeline"
import { readPublicLanding } from "@/lib/landing"
import type { LandingSectionKey, LandingValues } from "@/lib/landing-sections"

const SECTIONS: Record<LandingSectionKey, (content: LandingValues, items: LandingValues[]) => ReactNode> = {
  hero: (content) => (
    <StackedSection>
      <HeroSection content={content} />
    </StackedSection>
  ),
  mestres: (content, items) => <Mestres content={content} items={items} />,
  sobre: (content) => <AboutSection content={content} />,
  // musicas: (content) => <RecordsSection content={content} />,
  musicas: () => null, // seção de músicas desativada por enquanto
  timeline: (_, items) => <HorizontalTimeline items={items} />,
  contato: (content) => <CtaSection content={content} />,
  rodape: (content) => (
    <footer className="bg-stone-950 px-6 py-12 text-center text-sm text-stone-500">
      <p>&copy; {new Date().getFullYear()} {content.text}</p>
    </footer>
  ),
}

export default async function Home() {
  await connection()
  const sections = (await readPublicLanding()).filter((s) => s.visible)
  // O hero fica sempre primeiro: StackedSection supõe o topo da página.
  sections.sort((a, b) => Number(b.key === "hero") - Number(a.key === "hero"))

  return (
    <MotionProvider>
      <Navigation />
      <DeferredSceneCanvas />
      {sections.map((s) => (
        <Fragment key={s.key}>{SECTIONS[s.key](s.content, s.items)}</Fragment>
      ))}
    </MotionProvider>
  )
}
