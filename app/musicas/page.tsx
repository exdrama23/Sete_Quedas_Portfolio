import MotionProvider from "@/components/providers/MotionProvider"
import Navigation from "@/components/ui/Navigation"
import MusicDiscSection from "@/components/sections/MusicDiscSection"

export default function MusicasPage() {
  return (
    <MotionProvider>
      <Navigation />
      <MusicDiscSection />
      <footer className="bg-stone-950 px-6 py-12 text-center text-sm text-stone-500">
        <p>&copy; {new Date().getFullYear()} Capoeira Angola. Feito com axe.</p>
      </footer>
    </MotionProvider>
  )
}
