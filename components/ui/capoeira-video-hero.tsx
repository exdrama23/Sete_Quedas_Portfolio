"use client"

/* Hero em vídeo: a rolagem é o cursor do filme, o vídeo nunca toca sozinho.
   O texto fica na frente do vídeo e entra com uma abertura ao carregar. */

import { useCallback, useEffect, useRef } from "react"
import { motion, useMotionValueEvent, useReducedMotion, useScroll, type Variants } from "framer-motion"
import { Bodoni_Moda, DM_Mono } from "next/font/google"

import type { LandingValues } from "@/lib/landing-sections"

const bodoni = Bodoni_Moda({ subsets: ["latin"], variable: "--font-bodoni", display: "swap" })
const mono = DM_Mono({ subsets: ["latin"], weight: ["400", "500"], variable: "--font-dm-mono", display: "swap" })

const PAPER = "#F2EFE9"
const BLACK = "#0B0B0D"
const AXE = "#E0A800"

const VIDEO = "/assets/capoeira-ginga.mp4"
const FIRST_FRAME = "/assets/capoeira-ginga-inicio.jpg"
const LAST_FRAME = "/assets/capoeira-ginga-poster.jpg"
const FRAME = 1 / 30

const MONO = "[font-family:var(--font-dm-mono)] uppercase tracking-[0.12em]"
const BODONI = "[font-family:var(--font-bodoni)] font-black tracking-[-0.02em]"

const SOFT = [0.22, 1, 0.36, 1] as const
const STAGE: Variants = {
  hidden: {},
  shown: { transition: { staggerChildren: 0.14, delayChildren: 0.35 } },
}
const LINE: Variants = {
  hidden: { y: "110%" },
  shown: { y: "0%", transition: { duration: 1, ease: SOFT } },
}
const FADE: Variants = {
  hidden: { opacity: 0, y: 14 },
  shown: { opacity: 1, y: 0, transition: { duration: 0.9, ease: SOFT } },
}

export default function CapoeiraVideoHero({ content }: { content: LandingValues }) {
  const sectionRef = useRef<HTMLElement>(null)
  const videoRef = useRef<HTMLVideoElement>(null)
  const reduce = useReducedMotion()
  const { scrollYProgress } = useScroll({ target: sectionRef, offset: ["start start", "end end"] })

  const sync = useCallback(() => {
    const video = videoRef.current
    if (!video || !video.duration || video.seeking) return
    const time = Math.min(scrollYProgress.get() * video.duration, video.duration - FRAME / 2)
    if (Math.abs(time - video.currentTime) >= FRAME) video.currentTime = time
  }, [scrollYProgress])

  useMotionValueEvent(scrollYProgress, "change", sync)
  // Os metadados podem ter chegado antes da hidratação.
  useEffect(sync, [sync])

  const base = `${MONO} border-2 px-5 py-3 text-xs focus-visible:outline-3 focus-visible:outline-offset-4`

  return (
    <section
      ref={sectionRef}
      aria-label="Animação desenhada de dois capoeiristas jogando na roda, da Associação de Capoeira Sete Quedas: Gingando para a vida. Movimento, ritmo, axé."
      className={`relative h-[300svh] motion-reduce:h-svh ${bodoni.variable} ${mono.variable}`}
    >
      <div className="sticky top-0 h-svh overflow-hidden" style={{ backgroundColor: PAPER }}>
        <video
          ref={videoRef}
          aria-hidden
          muted
          playsInline
          preload="auto"
          poster={FIRST_FRAME}
          disablePictureInPicture
          onLoadedMetadata={sync}
          onSeeked={sync}
          className="absolute inset-0 h-full w-full object-cover motion-reduce:hidden"
        >
          {/* Com movimento reduzido o arquivo nem é baixado. */}
          <source src={VIDEO} type="video/mp4" media="(prefers-reduced-motion: no-preference)" />
        </video>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={LAST_FRAME}
          alt=""
          loading="lazy"
          className="absolute inset-0 hidden h-full w-full object-cover motion-reduce:block"
        />

        <div className="absolute inset-0 flex items-center justify-center px-4">
          <motion.div
            className="flex max-w-2xl flex-col items-center gap-5 p-6 text-center sm:p-10"
            style={{ backgroundColor: `${PAPER}E6`, color: BLACK }}
            variants={STAGE}
            initial={reduce ? false : "hidden"}
            animate="shown"
          >
            <h1 className={`${BODONI} overflow-hidden`} style={{ fontSize: "clamp(2rem, 6vw, 76px)" }}>
              <motion.span className="block" variants={LINE}>
                CAPOEIRA // GINGA
              </motion.span>
            </h1>
            <motion.p className={`${MONO} text-xs`} style={{ color: "#8a6500" }} variants={FADE}>
              MOVIMENTO · RITMO · AXÉ
            </motion.p>
            {content.text && (
              <motion.p className={`${MONO} max-w-xl text-xs leading-relaxed normal-case`} variants={FADE}>
                {content.text}
              </motion.p>
            )}
            <motion.div className="flex flex-wrap justify-center gap-3" variants={FADE}>
              {content.ctaPrimary && (
                <a
                  href="#raizes"
                  className={`${base} pointer-events-auto`}
                  style={{ borderColor: BLACK, backgroundColor: BLACK, color: PAPER, outlineColor: AXE }}
                >
                  {content.ctaPrimary}
                </a>
              )}
              {content.ctaSecondary && (
                <a
                  href="#contato"
                  className={`${base} pointer-events-auto`}
                  style={{ borderColor: BLACK, color: BLACK, outlineColor: AXE }}
                >
                  {content.ctaSecondary}
                </a>
              )}
            </motion.div>
          </motion.div>
        </div>

        <a
          href="#mestres"
          className="absolute right-4 bottom-4 rounded-full bg-stone-950/80 px-5 py-2 text-xs font-semibold uppercase tracking-wider text-amber-50 backdrop-blur-sm transition-colors hover:bg-stone-950 focus-visible:outline-3 focus-visible:outline-offset-3 focus-visible:outline-amber-600 sm:right-6 sm:bottom-6"
        >
          Ver a roda
        </a>
      </div>
    </section>
  )
}
