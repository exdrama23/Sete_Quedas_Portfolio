"use client"

import { useEffect, useRef, useState } from "react"
import { createPortal } from "react-dom"
import { ChevronLeft, ChevronRight, Info, X } from "lucide-react"

import { optimizedImage } from "@/lib/image"

export interface LightboxPhoto {
  id: string
  url: string
  title: string
  folder: string
  createdAt: string
}

const round = "absolute z-10 grid size-10 place-items-center rounded-full bg-black/45 text-stone-100 backdrop-blur hover:text-[#E0A800]"

export default function GalleryLightbox({
  photos,
  index,
  onIndex,
  onClose,
}: {
  photos: LightboxPhoto[]
  index: number
  onIndex: (index: number) => void
  onClose: () => void
}) {
  const [info, setInfo] = useState(false)
  // o zoom vale só para a foto em que foi aplicado
  const [zoomed, setZoomed] = useState({ id: "", scale: 1, origin: "center" })
  const stage = useRef<HTMLDivElement>(null)
  const thumbs = useRef<HTMLDivElement>(null)
  const drag = useRef<number | null>(null)
  const photo = photos[index]
  const scale = zoomed.id === photo.id ? zoomed.scale : 1
  const go = (step: number) => onIndex((index + step + photos.length) % photos.length)

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose()
      if (e.key === "ArrowLeft") go(-1)
      if (e.key === "ArrowRight") go(1)
    }
    window.addEventListener("keydown", onKey)
    return () => window.removeEventListener("keydown", onKey)
  })

  useEffect(() => {
    const previous = document.body.style.overflow
    document.body.style.overflow = "hidden"
    return () => {
      document.body.style.overflow = previous
    }
  }, [])

  // precisa ser não passivo para a roda dar zoom sem rolar a página
  useEffect(() => {
    const node = stage.current
    if (!node) return
    const onWheel = (e: WheelEvent) => {
      e.preventDefault()
      e.stopPropagation()
      setZoomed((z) => ({
        id: photo.id,
        origin: z.origin,
        scale: Math.min(4, Math.max(1, (z.id === photo.id ? z.scale : 1) - e.deltaY / 400)),
      }))
    }
    node.addEventListener("wheel", onWheel, { passive: false })
    return () => node.removeEventListener("wheel", onWheel)
  }, [photo.id])

  useEffect(() => {
    thumbs.current?.children[index]?.scrollIntoView({ inline: "center", block: "nearest" })
  }, [index])

  return createPortal(
    <div role="dialog" aria-modal="true" aria-label="Foto ampliada" className="fixed inset-0 z-[300] flex flex-col overflow-hidden bg-black text-stone-100">
      <div
        aria-hidden="true"
        className="absolute -inset-16 bg-cover bg-center blur-3xl brightness-[0.4]"
        style={{ backgroundImage: `url("${optimizedImage(photo.url, 160)}")` }}
      />
      <div className="relative flex min-h-0 flex-1 flex-col md:flex-row">
        <div
          ref={stage}
          className="relative min-h-0 min-w-0 flex-1 touch-none overflow-hidden"
          onDoubleClick={(e) => {
            if (!(e.target as Element).closest("button")) setZoomed({ id: photo.id, scale: scale > 1 ? 1 : 2.5, origin: "center" })
          }}
          onPointerDown={(e) => {
            drag.current = (e.target as Element).closest("button") ? null : e.clientX
          }}
          onPointerUp={(e) => {
            const moved = drag.current === null ? 0 : e.clientX - drag.current
            drag.current = null
            if (scale === 1 && Math.abs(moved) > 50) go(moved < 0 ? 1 : -1)
          }}
          onPointerMove={(e) => {
            if (scale === 1) return
            const box = e.currentTarget.getBoundingClientRect()
            setZoomed({ id: photo.id, scale, origin: `${((e.clientX - box.left) / box.width) * 100}% ${((e.clientY - box.top) / box.height) * 100}%` })
          }}
        >
          <span className="absolute left-3 top-4 z-10 rounded-full bg-black/45 px-2.5 py-1 text-xs font-bold">
            {index + 1} / {photos.length}
          </span>
          <button type="button" className={`${round} right-[60px] top-3`} aria-label="Informações" aria-pressed={info} onClick={() => setInfo(!info)}>
            <Info className="size-5" />
          </button>
          <button type="button" className={`${round} right-3 top-3`} aria-label="Fechar" onClick={onClose} autoFocus>
            <X className="size-5" />
          </button>
          <button type="button" className={`${round} left-3 top-1/2 hidden md:grid`} aria-label="Anterior" onClick={() => go(-1)}>
            <ChevronLeft className="size-5" />
          </button>
          <button type="button" className={`${round} right-3 top-1/2 hidden md:grid`} aria-label="Próxima" onClick={() => go(1)}>
            <ChevronRight className="size-5" />
          </button>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={optimizedImage(photo.url, 2000)}
            alt={photo.title}
            draggable={false}
            className="h-full w-full select-none object-contain transition-transform duration-300"
            style={{ transform: `scale(${scale})`, transformOrigin: zoomed.origin }}
          />
        </div>
        {info && (
          <dl className="grid max-h-56 w-full grid-cols-[auto_1fr] content-start gap-x-4 gap-y-2.5 overflow-auto border-white/10 bg-black/45 p-5 text-[13px] backdrop-blur-xl md:max-h-none md:w-[300px] md:border-l">
            <dt className="col-span-2 font-display text-lg font-bold text-[#E0A800]">{photo.title}</dt>
            <dt className="text-stone-400">Pasta</dt>
            <dd className="text-right font-semibold">{photo.folder}</dd>
            <dt className="text-stone-400">Enviada em</dt>
            <dd className="text-right font-semibold">
              {new Date(photo.createdAt).toLocaleDateString("pt-BR", { dateStyle: "long", timeZone: "America/Maceio" })}
            </dd>
          </dl>
        )}
      </div>
      <div ref={thumbs} className="relative flex gap-2 overflow-x-auto border-t border-white/10 bg-black/30 p-2.5 backdrop-blur-xl [scrollbar-width:none]">
        {photos.map((item, i) => (
          <button
            key={item.id}
            type="button"
            aria-label={item.title}
            onClick={() => onIndex(i)}
            className={`size-12 shrink-0 overflow-hidden rounded-lg border-2 md:size-16 ${i === index ? "border-[#E0A800]" : "border-transparent opacity-65"}`}
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={optimizedImage(item.url, 160)} alt="" loading="lazy" className="h-full w-full object-cover" />
          </button>
        ))}
      </div>
    </div>,
    document.body,
  )
}
