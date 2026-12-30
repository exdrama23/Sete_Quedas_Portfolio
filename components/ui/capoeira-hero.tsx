"use client"

/* CAPOEIRA // GINGA: 720 frames controlados pela rolagem.
   A rolagem (GSAP ScrollTrigger) escolhe um frame inteiro; o quadro é desenhado
   a partir desse número, conforme lib/capoeira-timeline.ts. */

import { useEffect, useRef, useState, useSyncExternalStore } from "react"
import { Bebas_Neue, Bodoni_Moda, DM_Mono } from "next/font/google"
import { gsap } from "gsap"
import { ScrollTrigger } from "gsap/ScrollTrigger"

import { colorsAt, Stage } from "@/components/ui/capoeira-stage"
import {
  AXE,
  BLACK,
  frameFromProgress,
  PAPER,
  SCROLL_SVH,
  sceneAt,
  STILL_FRAME,
} from "@/lib/capoeira-timeline"
import type { LandingValues } from "@/lib/landing-sections"

const bodoni = Bodoni_Moda({ subsets: ["latin"], variable: "--font-bodoni", display: "swap" })
const bebas = Bebas_Neue({ subsets: ["latin"], weight: "400", variable: "--font-bebas", display: "swap" })
const mono = DM_Mono({ subsets: ["latin"], weight: ["400", "500"], variable: "--font-dm-mono", display: "swap" })
const FONTS = `${bodoni.variable} ${bebas.variable} ${mono.variable}`

const MONO = "[font-family:var(--font-dm-mono)] uppercase tracking-[0.12em]"
const BODONI = "[font-family:var(--font-bodoni)] font-black tracking-[-0.02em]"

const GRAIN =
  "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='240' height='240'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='.85' stitchTiles='stitch'/%3E%3CfeColorMatrix type='saturate' values='0'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E\")"

function useMedia(query: string) {
  return useSyncExternalStore(
    (notify) => {
      const list = window.matchMedia(query)
      list.addEventListener("change", notify)
      return () => list.removeEventListener("change", notify)
    },
    () => window.matchMedia(query).matches,
    () => false,
  )
}

function Canvas({ frame, narrow }: { frame: number; narrow: boolean }) {
  return (
    <svg
      viewBox={narrow ? "260 0 1400 1080" : "0 0 1920 1080"}
      preserveAspectRatio="xMidYMid meet"
      className="h-full w-full overflow-visible"
      aria-hidden
      focusable="false"
    >
      <Stage frame={frame} visibleWidth={narrow ? 1400 : 1920} />
    </svg>
  )
}

function Actions({ content }: { content: LandingValues }) {
  const base = `${MONO} border-2 px-5 py-3 text-xs focus-visible:outline-3 focus-visible:outline-offset-4`
  return (
    <div className="flex flex-wrap justify-center gap-3">
      <a href="#raizes" className={base} style={{ borderColor: PAPER, backgroundColor: PAPER, color: BLACK, outlineColor: AXE }}>
        {content.ctaPrimary}
      </a>
      <a href="#contato" className={base} style={{ borderColor: PAPER, color: PAPER, outlineColor: AXE }}>
        {content.ctaSecondary}
      </a>
    </div>
  )
}

function Signature({ frame, content }: { frame: number; content: LandingValues }) {
  return (
    <div className="absolute inset-0 flex flex-col items-center justify-center gap-6 px-4 text-center">
      {frame >= 705 && (
        <p aria-hidden className={BODONI} style={{ color: PAPER, fontSize: "clamp(1.9rem, min(3.96vw, 7svh), 76px)" }}>
          CAPOEIRA // GINGA
        </p>
      )}
      {frame >= 709 && (
        <>
          <p className={MONO} style={{ color: AXE, fontSize: "clamp(0.75rem, 0.94vw, 18px)" }}>
            MOVIMENTO · RITMO · AXÉ
          </p>
          <Actions content={content} />
        </>
      )}
    </div>
  )
}

function Titles({ content }: { content: LandingValues }) {
  return (
    <div className="sr-only">
      <h1>
        Capoeira // Ginga: {content.line1} {content.line2} {content.line3}
      </h1>
      <p>{content.kicker}</p>
      <p>{content.text}</p>
      <p>
        Animação conduzida pela rolagem: berimbau e caxixi, ginga, esquiva, meia-lua de compasso, negativa, rolê, aú e
        armada entre dois capoeiristas, sem contato.
      </p>
    </div>
  )
}

function StillHero({ content, narrow }: { content: LandingValues; narrow: boolean }) {
  return (
    <header className={`${FONTS} relative flex min-h-[100svh] w-full flex-col pt-16`} style={{ backgroundColor: PAPER, color: BLACK }}>
      <div className="h-[52svh] w-full overflow-hidden">
        <Canvas frame={STILL_FRAME} narrow={narrow} />
      </div>
      <div className="relative flex grow flex-col items-center justify-center gap-5 px-6 py-10 text-center" style={{ backgroundColor: BLACK, color: PAPER }}>
        <h1 className={BODONI} style={{ fontSize: "clamp(2rem, 6vw, 76px)" }}>
          CAPOEIRA // GINGA
        </h1>
        <p className={`${MONO} text-xs`} style={{ color: AXE }}>
          MOVIMENTO · RITMO · AXÉ
        </p>
        <p className={`${MONO} max-w-xl text-xs leading-relaxed normal-case`}>{content.text}</p>
        <Actions content={content} />
      </div>
    </header>
  )
}

function ScrollHero({ content, narrow }: { content: LandingValues; narrow: boolean }) {
  const trackRef = useRef<HTMLDivElement>(null)
  const [frame, setFrame] = useState(1)

  useEffect(() => {
    const track = trackRef.current
    if (!track) return
    gsap.registerPlugin(ScrollTrigger)
    const ctx = gsap.context(() => {
      const playhead = { progress: 0 }
      // scrub: true, sem atraso: o frame acompanha exatamente a posição da rolagem.
      gsap.to(playhead, {
        progress: 1,
        ease: "none",
        scrollTrigger: { trigger: track, start: "top top", end: "bottom bottom", scrub: true },
        onUpdate: () => setFrame(frameFromProgress(playhead.progress)),
      })
    }, track)
    return () => ctx.revert()
  }, [])

  const scene = sceneAt(frame)
  const { bg, ink } = colorsAt(frame)
  const signature = scene.id === "SC37"
  const grainStep = frame >= 604 && frame <= 612 ? 604 : frame

  const skip = () => {
    const track = trackRef.current
    if (!track) return
    window.scrollTo({ top: window.scrollY + track.getBoundingClientRect().bottom, behavior: "instant" })
  }

  return (
    <header className={`${FONTS} relative w-full`}>
      <Titles content={content} />
      <div ref={trackRef} className="relative" style={{ height: `${SCROLL_SVH + 100}svh` }}>
        <div
          className="sticky top-0 h-[100svh] w-full overflow-hidden"
          style={{ backgroundColor: bg, color: ink }}
          data-frame={frame}
          data-scene={scene.id}
        >
          <div className={`absolute inset-x-0 top-16 ${narrow ? "bottom-[24svh]" : "bottom-0"}`}>
            <Canvas frame={frame} narrow={narrow} />
          </div>

          <div
            aria-hidden
            className="pointer-events-none absolute inset-0 opacity-[0.035]"
            style={{ backgroundImage: GRAIN, backgroundPosition: `${(grainStep * 37) % 240}px ${(grainStep * 53) % 240}px` }}
          />

          {signature && <Signature frame={frame} content={content} />}

          {/* rodapé técnico: fora dos flashes, sobre tarja própria para manter contraste */}
          {!scene.flash && !signature && (
            <div className={`${MONO} pointer-events-none absolute inset-x-4 bottom-16 flex flex-col items-start gap-2 text-[11px]`}>
              {frame <= 24 && (
                <p className="max-w-[34ch] px-2 py-1" style={{ backgroundColor: PAPER, color: BLACK }}>
                  {content.kicker} · role para entrar na roda
                </p>
              )}
              <p aria-hidden className="px-2 py-1 tabular-nums" style={{ backgroundColor: ink, color: bg }}>
                {scene.id} · F{String(frame).padStart(3, "0")} · {scene.name}
              </p>
            </div>
          )}

          {!signature && (
            <button
              type="button"
              onClick={skip}
              className={`${MONO} absolute bottom-4 right-4 cursor-pointer border-2 px-4 py-2 text-[11px] focus-visible:outline-3 focus-visible:outline-offset-3`}
              style={{ backgroundColor: PAPER, color: BLACK, borderColor: BLACK, outlineColor: AXE }}
            >
              Pular animação
            </button>
          )}
        </div>
      </div>
    </header>
  )
}

export default function CapoeiraHero({ content }: { content: LandingValues }) {
  const reduced = useMedia("(prefers-reduced-motion: reduce)")
  const narrow = useMedia("(max-aspect-ratio: 1/1)")
  const Hero = reduced ? StillHero : ScrollHero
  return <Hero content={content} narrow={narrow} />
}
