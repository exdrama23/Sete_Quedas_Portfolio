"use client"

import { useMemo, useSyncExternalStore } from "react"
import Link from "next/link"

import FocusGrid from "@/components/ui/focus-grid"
import { InView } from "@/components/ui/in-view"
import { optimizedImage } from "@/lib/image"

const subscribe = (query: string) => (onChange: () => void) => {
  const list = window.matchMedia(query)
  list.addEventListener("change", onChange)
  return () => list.removeEventListener("change", onChange)
}
const useMedia = (query: string) => useSyncExternalStore(subscribe(query), () => window.matchMedia(query).matches, () => false)

export default function Galeria({ images }: { images: { id: string; url: string; alt: string }[] }) {
  const wide = useMedia("(min-width: 768px)")
  const reduced = useMedia("(prefers-reduced-motion: reduce)")
  const items = useMemo(
    () => images.map((image) => ({ src: optimizedImage(image.url, 900), alt: image.alt || "Foto da galeria Sete Quedas", title: image.alt || undefined })),
    [images],
  )

  return (
    <section id="galeria-destaque" className="bg-stone-50 py-24 text-stone-900 md:py-28">
      <h2 className="text-center font-serif text-5xl font-medium tracking-tight md:text-7xl">Galeria</h2>

      {/* Menor que a tela: sobra onde tocar para rolar a página. */}
      <div className="mt-12">
        <InView
          viewOptions={{ once: true, margin: "0px 0px -250px 0px" }}
          variants={{ hidden: {}, visible: { transition: { staggerChildren: 0.09 } } }}
        >
          <FocusGrid
            items={items}
            columns={wide ? 6 : 3}
            rows={wide ? 4 : 5}
            strength={reduced ? 0 : 3}
            label="Galeria"
            className="h-[70svh] w-full md:h-[85svh]"
          />
        </InView>
      </div>

      <p className="mt-12 text-center">
        <Link href="/galeria" className="border-b-2 border-amber-600 pb-1 font-semibold transition-colors hover:text-amber-800">
          Ver a galeria completa
        </Link>
      </p>
    </section>
  )
}
