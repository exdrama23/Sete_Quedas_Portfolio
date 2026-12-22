import MotionProvider from "@/components/providers/MotionProvider"
import Navigation from "@/components/ui/Navigation"
import GaleriaSection from "@/components/sections/GaleriaSection"

export default function GaleriaPage() {
  return (
    <MotionProvider>
      <Navigation />
      <GaleriaSection />
      <footer className="bg-[#09090B] border-t border-white/10 px-6 py-12 text-center text-sm text-stone-500">
        <p>&copy; {new Date().getFullYear()} Capoeira Angola. Feito com axe.</p>
      </footer>
    </MotionProvider>
  )
}
