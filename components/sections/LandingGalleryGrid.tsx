"use client"

import { useEffect, useRef, useState, useSyncExternalStore } from "react"
import Link from "next/link"

import { optimizedImage } from "@/lib/image"
import { distribute, masonryColumns, subscribeResize, useImageRatios } from "@/lib/use-image-ratios"

const BATCH = 20

const CSS = `
@keyframes landing-photo-in {
  from { opacity: 0; transform: translateY(16px); }
  to { opacity: 1; transform: none; }
}
@media (prefers-reduced-motion: no-preference) {
  .landing-photo {
    animation: landing-photo-in linear both;
    animation-timeline: view();
    animation-range: entry 0% entry 40%;
  }
}
`

export default function LandingGalleryGrid({ images }: { images: { id: string; url: string; alt: string }[] }) {
  const [count, setCount] = useState(BATCH)
  const sentinel = useRef<HTMLDivElement>(null)
  const columns = useSyncExternalStore(subscribeResize, () => masonryColumns(window.innerWidth), () => 2)
  const done = count >= images.length

  // Recriado a cada lote: se o fim continuar à vista, o próximo lote é carregado.
  useEffect(() => {
    const node = sentinel.current
    if (!node) return
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) setCount((current) => current + BATCH)
      },
      { rootMargin: "0px 0px 400px 0px" },
    )
    observer.observe(node)
    return () => observer.disconnect()
  }, [count])

  const visible = images.slice(0, count)
  const { ratio } = useImageRatios(visible.map((image) => image.url))

  return (
    // overflow-x-clip, não hidden: hidden viraria o "scroller" da animação view().
    <section id="galeria-destaque" className="overflow-x-clip bg-[#09090B] py-16 text-[#fdf6e3] md:py-24">
      <style>{CSS}</style>
      <h2 className="px-4 text-center font-serif text-5xl font-medium tracking-tight md:text-7xl">Galeria</h2>

      <div className="mt-10 flex items-start gap-1 px-1">
        {distribute(visible, columns, (image) => 1 / ratio(image.url)).map((column, i) => (
          <div key={i} className="flex min-w-0 flex-1 flex-col gap-1">
            {column.map((image) => (
              <div key={image.id} className="landing-photo overflow-hidden bg-[#141416]" style={{ aspectRatio: ratio(image.url) }}>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={optimizedImage(image.url, 640)}
                  alt={image.alt || "Foto da galeria Sete Quedas"}
                  loading="lazy"
                  decoding="async"
                  className="h-full w-full object-cover"
                />
              </div>
            ))}
          </div>
        ))}
      </div>

      {done ? (
        <p className="mt-12 text-center">
          <Link href="/galeria" className="border-b-2 border-[#E0A800] pb-1 font-semibold transition-colors hover:text-[#E0A800]">
            Ver a galeria completa
          </Link>
        </p>
      ) : (
        <div ref={sentinel} aria-hidden className="h-px" />
      )}
    </section>
  )
}
