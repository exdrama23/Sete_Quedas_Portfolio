"use client"

import { useEffect, useRef, useState, useSyncExternalStore, type CSSProperties } from "react"
import Link from "next/link"

import { optimizedImage } from "@/lib/image"

// Grade baseada em "Masonry Grid with Scroll Animation" (21st.dev, @ravikatiyar162).

const BATCH = 20
const RATIOS = ["aspect-[3/4]", "aspect-square", "aspect-[4/5]", "aspect-[4/3]", "aspect-[2/3]"]
const QUERIES = ["(min-width: 1024px)", "(min-width: 768px)"]

const CSS = `
@keyframes landing-photo-in {
  from { opacity: 0; transform: translateY(48px) scale(.9) rotate(var(--tilt)); }
  to { opacity: 1; transform: none; }
}
@media (prefers-reduced-motion: no-preference) {
  .landing-photo {
    animation: landing-photo-in linear both;
    animation-timeline: view();
    animation-range: entry 0% entry 80%;
  }
}
`

function subscribe(onChange: () => void) {
  const lists = QUERIES.map((query) => window.matchMedia(query))
  lists.forEach((list) => list.addEventListener("change", onChange))
  return () => lists.forEach((list) => list.removeEventListener("change", onChange))
}

const readColumns = () => (window.matchMedia(QUERIES[0]).matches ? 4 : window.matchMedia(QUERIES[1]).matches ? 3 : 2)

export default function LandingGalleryGrid({ images }: { images: { id: string; url: string; alt: string }[] }) {
  const [count, setCount] = useState(BATCH)
  const sentinel = useRef<HTMLDivElement>(null)
  const columns = useSyncExternalStore(subscribe, readColumns, () => 2)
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

  return (
    // overflow-x-clip, não hidden: hidden viraria o "scroller" da animação view().
    <section id="galeria-destaque" className="overflow-x-clip bg-stone-50 px-4 py-24 text-stone-900 sm:px-6 md:py-28">
      <style>{CSS}</style>
      <h2 className="text-center font-serif text-5xl font-medium tracking-tight md:text-7xl">Galeria</h2>

      <div className="mx-auto mt-12 flex max-w-6xl items-start gap-3 md:gap-4">
        {Array.from({ length: columns }, (_, column) => (
          <div key={column} className="flex min-w-0 flex-1 flex-col gap-3 md:gap-4">
            {visible.map((image, index) =>
              index % columns === column ? (
                <div
                  key={image.id}
                  className={`landing-photo overflow-hidden rounded-md bg-stone-200 ${RATIOS[(index * 3) % RATIOS.length]}`}
                  style={{ "--tilt": column < columns / 2 ? "-4deg" : "4deg" } as CSSProperties}
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={optimizedImage(image.url, 640)}
                    alt={image.alt || "Foto da galeria Sete Quedas"}
                    loading="lazy"
                    decoding="async"
                    className="h-full w-full object-cover"
                  />
                </div>
              ) : null,
            )}
          </div>
        ))}
      </div>

      {done ? (
        <p className="mt-12 text-center">
          <Link href="/galeria" className="border-b-2 border-amber-600 pb-1 font-semibold transition-colors hover:text-amber-800">
            Ver a galeria completa
          </Link>
        </p>
      ) : (
        <div ref={sentinel} aria-hidden className="h-px" />
      )}
    </section>
  )
}
