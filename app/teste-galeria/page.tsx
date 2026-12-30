// TESTE: rota temporária com fotos fictícias (public/teste-galeria). Apagar as duas pastas depois.
// Não grava nada no banco nem na Cloudinary.
import type { Metadata } from "next"

import MotionProvider from "@/components/providers/MotionProvider"
import Navigation from "@/components/ui/Navigation"
import GaleriaSection from "@/components/sections/GaleriaSection"
import CapoeiraDrawerFooter from "@/components/ui/capoeira-drawer-footer"
import type { GalleryFolderDTO } from "@/lib/gallery-types"

export const metadata: Metadata = { title: "TESTE — Galeria", robots: { index: false } }

const TEST_FOLDERS: GalleryFolderDTO[] = ["TESTE Roda", "TESTE Batizado", "TESTE Oficina"].map(
  (name, folder) => ({
    id: `teste-${folder}`,
    name,
    visible: true,
    images: Array.from({ length: 20 }, (_, i) => {
      const n = String(folder * 20 + i + 1).padStart(2, "0")
      return {
        id: `teste-${n}`,
        folderId: `teste-${folder}`,
        url: `/teste-galeria/teste-${n}.jpg`,
        alt: `TESTE foto ${n}`,
        visible: true,
        createdAt: new Date(Date.UTC(2026, 11 - folder, 15)).toISOString(),
      }
    }),
  }),
)

export default function TesteGaleriaPage() {
  return (
    <MotionProvider>
      <div className="flex min-h-dvh flex-col bg-[#09090B]">
        <Navigation />
        <GaleriaSection testFolders={TEST_FOLDERS} />
        <CapoeiraDrawerFooter variant="discreto" />
      </div>
    </MotionProvider>
  )
}
