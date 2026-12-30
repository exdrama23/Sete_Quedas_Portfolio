import MotionProvider from "@/components/providers/MotionProvider"
import Navigation from "@/components/ui/Navigation"
import GaleriaSection from "@/components/sections/GaleriaSection"
import CapoeiraDrawerFooter from "@/components/ui/capoeira-drawer-footer"

export default function GaleriaPage() {
  return (
    <MotionProvider>
      <div className="flex min-h-dvh flex-col bg-[#09090B]">
        <Navigation />
        <GaleriaSection />
        <CapoeiraDrawerFooter variant="discreto" />
      </div>
    </MotionProvider>
  )
}
