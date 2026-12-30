"use client"

import { useCallback, useEffect, useRef, useState, useSyncExternalStore } from "react"

import { getLoaderDone, subscribeLoaderDone } from "@/components/ui/sete-quedas-preloader"

// Cloudinary primeiro; se cair, cai para os arquivos locais em /assets.
const CLOUD_BASE = "https://res.cloudinary.com/xsypd83h/video/upload/sete-quedas/video"
const SOURCES = {
  portrait: { cloud: `${CLOUD_BASE}/capoeira-ginga-mobile.mp4`, local: "/assets/capoeira-ginga-mobile.mp4" },
  landscape: { cloud: `${CLOUD_BASE}/capoeira-ginga.mp4`, local: "/assets/capoeira-ginga.mp4" },
}
const POSTER = "/assets/capoeira-ginga-inicio.jpg"

const PORTRAIT_QUERY = "(orientation: portrait)"
const subscribePortrait = (cb: () => void) => {
  const mq = window.matchMedia(PORTRAIT_QUERY)
  mq.addEventListener("change", cb)
  return () => mq.removeEventListener("change", cb)
}
const getPortrait = () => window.matchMedia(PORTRAIT_QUERY).matches

type Phase = "playing" | "fading" | "done"

// Sinal compartilhado: o hero só anima depois que a abertura termina.
let introDone = false
const listeners = new Set<() => void>()
export const subscribeIntroDone = (cb: () => void) => {
  listeners.add(cb)
  return () => listeners.delete(cb)
}
export const getIntroDone = () => introDone
const markIntroDone = () => {
  introDone = true
  listeners.forEach((cb) => cb())
}

// Abertura: toca o vídeo uma vez por cima do site e some revelando a home.
export default function CapoeiraIntro() {
  const [phase, setPhase] = useState<Phase>("playing")
  const loaded = useSyncExternalStore(subscribeLoaderDone, getLoaderDone, () => false)
  const videoRef = useRef<HTMLVideoElement>(null)
  const portrait = useSyncExternalStore(subscribePortrait, getPortrait, () => false)
  // 0 = Cloudinary, 1 = arquivo local de reserva
  const [stage, setStage] = useState<0 | 1>(0)
  const source = portrait ? SOURCES.portrait : SOURCES.landscape

  const finish = useCallback(() => {
    setPhase((p) => (p === "playing" ? "fading" : p))
  }, [])

  useEffect(() => {
    if (!loaded) return
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      markIntroDone()
      return
    }
    const html = document.documentElement
    html.style.overflow = "hidden"
    window.scrollTo(0, 0)
    return () => {
      html.style.overflow = ""
    }
  }, [loaded])

  // autoplay bloqueado: fica o pôster com o botão de pular
  useEffect(() => {
    if (loaded) videoRef.current?.play().catch(() => {})
  }, [loaded, stage, portrait])

  const onVideoError = useCallback(() => {
    if (stage === 0) setStage(1)
    else finish()
  }, [stage, finish])

  useEffect(() => {
    if (phase !== "fading") return
    const t = window.setTimeout(() => {
      window.scrollTo(0, 0)
      document.documentElement.style.overflow = ""
      markIntroDone()
      setPhase("done")
    }, 700)
    return () => window.clearTimeout(t)
  }, [phase])

  if (phase === "done") return null

  // Com movimento reduzido, a capa fica oculta por CSS (motion-reduce:hidden).

  return (
    <div
      aria-label="Introdução"
      className={`fixed inset-0 z-[250] bg-black transition-opacity duration-700 motion-reduce:hidden ${
        phase === "fading" ? "opacity-0" : "opacity-100"
      }`}
    >
      <video
        ref={videoRef}
        data-intro
        src={stage === 0 ? source.cloud : source.local}
        poster={POSTER}
        muted
        playsInline
        preload="auto"
        onEnded={finish}
        onError={onVideoError}
        className="h-full w-full object-cover"
      />
      <button
        type="button"
        onClick={finish}
        className="absolute bottom-6 right-6 bg-[#F2EFE9] px-4 py-2 font-mono text-xs uppercase tracking-widest text-black"
      >
        Pular animação
      </button>
    </div>
  )
}
