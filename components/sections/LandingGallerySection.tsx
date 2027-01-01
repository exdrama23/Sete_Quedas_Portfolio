import Galeria from "@/components/landing-v3/Galeria"
import LandingGalleryGrid from "@/components/sections/LandingGalleryGrid"
import { prisma } from "@/lib/prisma"

/** A seção só existe a partir desta quantidade de fotos publicadas. */
const MIN_IMAGES = 80

/** Fisher-Yates: uma ordem nova a cada requisição. */
function shuffle<T>(items: T[]) {
  for (let i = items.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[items[i], items[j]] = [items[j], items[i]]
  }
  return items
}

async function readImages() {
  try {
    return await prisma.galleryImage.findMany({
      where: { visible: true, folder: { visible: true } },
      select: { id: true, url: true, alt: true },
    })
  } catch (error) {
    console.error("[landing] Falha ao ler a galeria:", error)
    return []
  }
}

/** `lens`: a grade com lente da landing atual; /inicio-anterior mantém a grade antiga. */
export default async function LandingGallerySection({ lens = false }: { lens?: boolean }) {
  const images = await readImages()
  if (images.length < MIN_IMAGES) return null

  const Grid = lens ? Galeria : LandingGalleryGrid
  return <Grid images={shuffle(images)} />
}
