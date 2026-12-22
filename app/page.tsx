import MotionProvider from "@/components/providers/MotionProvider"
import Navigation from "@/components/ui/Navigation"
import DeferredSceneCanvas from "@/components/scene/DeferredSceneCanvas"
import HeroSection from "@/components/sections/HeroSection"
import Mestres from "@/components/sections/Mestres"
import CtaSection from "@/components/sections/CtaSection"
import AboutSection from "@/components/sections/Aboult"
import StackedSection from "@/components/ui/ScrollReveal"
import RecordsSection from "@/components/sections/RecordsSection"
import HorizontalTimeline from "@/components/sections/Timeline"


export default function Home() {
  return (
    <MotionProvider>
      <Navigation />
      <DeferredSceneCanvas />
      <StackedSection>
        <HeroSection />
      </StackedSection>
      <Mestres />
      <AboutSection />
      <RecordsSection />
      <HorizontalTimeline />
      <footer className="bg-stone-950 px-6 py-12 text-center text-sm text-stone-500">
        <p>&copy; {new Date().getFullYear()} Capoeira Angola. Feito com axe.</p>
      </footer>
    </MotionProvider>
  )
}
