"use client"

import { useCallback, useEffect, useRef, useState, useSyncExternalStore } from "react"
import { Music2, Pause, Play, RotateCcw, RotateCw, SkipBack, SkipForward, Volume2, X } from "lucide-react"

import { SOUNDTRACK, type Track } from "@/lib/soundtrack"

// iOS só libera áudio em touchend/pointerup; o listener sai assim que o play der certo.
const UNLOCK_EVENTS = ["pointerdown", "pointerup", "touchend", "keydown"] as const

const BALL = 56

const fmt = (s: number) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, "0")}`

const focus = "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-400"
const control = `grid size-11 flex-none place-items-center rounded-full text-amber-100 transition-colors hover:bg-white/10 hover:text-amber-400 ${focus}`
const range = `h-11 min-w-0 cursor-pointer accent-amber-500 ${focus}`

// ordem sorteada uma vez por carregamento da página; o servidor renderiza a ordem original
let shuffled: Track[] | null = null
function getShuffled() {
  if (!shuffled) {
    shuffled = [...SOUNDTRACK]
    for (let i = shuffled.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1))
      ;[shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]]
    }
    shuffled.sort((a, b) => Number(!!b.primeira) - Number(!!a.primeira))
  }
  return shuffled
}
const getOriginal = () => SOUNDTRACK

// squash & stretch com origem no centro da bola (à direita do painel)
const PANEL_CSS = `
.trilha-painel { visibility: hidden; }
.trilha-painel[data-open="true"] { visibility: visible; }
@media (prefers-reduced-motion: no-preference) {
  .trilha-painel[data-open="true"] { animation: trilha-abre 0.55s ease-out; }
  .trilha-painel[data-open="false"] { animation: trilha-fecha 0.4s ease-in; }
}
@keyframes trilha-abre {
  0% { opacity: 0; transform: scale(0.12); }
  20% { opacity: 1; }
  55% { transform: scale(1.04, 0.9); }
  72% { transform: scale(0.97, 1.05); }
  86% { transform: scale(1.01, 0.98); }
  100% { opacity: 1; transform: scale(1); }
}
@keyframes trilha-fecha {
  0% { visibility: visible; opacity: 1; transform: scale(1); }
  20% { transform: scale(0.97, 1.05); }
  42% { visibility: visible; opacity: 1; transform: scale(1.04, 0.9); }
  100% { visibility: hidden; opacity: 0; transform: scale(0.12); }
}
`
const subscribeNothing = () => () => {}

export default function SoundtrackPlayer() {
  return SOUNDTRACK.length ? <Player /> : null
}

function Player() {
  const audioRef = useRef<HTMLAudioElement>(null)
  const rootRef = useRef<HTMLDivElement>(null)
  const ballRef = useRef<HTMLButtonElement>(null)
  // vale até a primeira faixa carregar ou o usuário trocar de música
  const firstPlayRef = useRef(true)
  const [index, setIndex] = useState(0)
  const [unlocked, setUnlocked] = useState(false)
  const [playing, setPlaying] = useState(false)
  // null = nunca aberto: evita a animação de fechar na montagem
  const [open, setOpen] = useState<boolean | null>(null)
  const [time, setTime] = useState(0)
  const [duration, setDuration] = useState(0)
  const [volume, setVolume] = useState(0.6)
  // quanto a bola precisa subir para não cobrir a corda do rodapé
  const [lift, setLift] = useState(0)
  // quanto só o painel precisa subir, para a bola não se mexer ao abrir
  const [panelLift, setPanelLift] = useState(0)
  const list = useSyncExternalStore(subscribeNothing, getShuffled, getOriginal)
  const track = list[index]

  const play = useCallback(() => audioRef.current?.play().catch(() => {}), [])

  useEffect(() => {
    if (audioRef.current) audioRef.current.volume = volume
  }, [volume])

  useEffect(() => {
    const remove = () => UNLOCK_EVENTS.forEach((e) => window.removeEventListener(e, unlock, true))
    let done = false
    function unlock() {
      audioRef.current?.play().then(
        () => {
          if (done) return
          done = true
          remove()
          setUnlocked(true)
        },
        () => {},
      )
    }
    UNLOCK_EVENTS.forEach((e) => window.addEventListener(e, unlock, true))
    return remove
  }, [])

  useEffect(() => {
    let raf = 0
    const measure = () => {
      raf = 0
      let next = 0
      const rope = document.querySelector(".ppd-handle")?.getBoundingClientRect()
      // 96 = topo da bola na posição de descanso
      if (rope && rope.top < window.innerHeight && rope.bottom > window.innerHeight - 96) {
        next = Math.round(window.innerHeight - rope.top + 8)
      }
      setLift(next)
      const panel = rootRef.current?.querySelector<HTMLElement>("#trilha-painel")
      if (!panel || !rootRef.current) return
      // offsetHeight ignora a escala da animação
      const base = rootRef.current.getBoundingClientRect().bottom
      const covers = rope && rope.top < base && rope.bottom > base - panel.offsetHeight
      setPanelLift(covers ? Math.round(base - rope.top + 8) : 0)
    }
    const schedule = () => {
      raf ||= requestAnimationFrame(measure)
    }
    schedule()
    // o rodapé pode montar depois da navegação
    const timer = window.setInterval(schedule, 1000)
    window.addEventListener("scroll", schedule, { passive: true })
    window.addEventListener("resize", schedule)
    return () => {
      cancelAnimationFrame(raf)
      window.clearInterval(timer)
      window.removeEventListener("scroll", schedule)
      window.removeEventListener("resize", schedule)
    }
  }, [open])

  useEffect(() => {
    if (!open) return
    const outside = (e: PointerEvent) => {
      if (!rootRef.current?.contains(e.target as Node)) setOpen(false)
    }
    const escape = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return
      setOpen(false)
      ballRef.current?.focus()
    }
    document.addEventListener("pointerdown", outside)
    document.addEventListener("keydown", escape)
    return () => {
      document.removeEventListener("pointerdown", outside)
      document.removeEventListener("keydown", escape)
    }
  }, [open])

  const go = (step: number) => {
    const el = audioRef.current
    if (!el) return
    firstPlayRef.current = false
    const next = (index + step + list.length) % list.length
    setIndex(next)
    setTime(0)
    setDuration(0)
    el.src = list[next].audio
    play()
  }

  const seek = (value: number) => {
    const el = audioRef.current
    if (!el || !duration) return
    el.currentTime = Math.min(duration, Math.max(0, value))
    setTime(el.currentTime)
  }

  const close = () => {
    setOpen(false)
    ballRef.current?.focus()
  }

  return (
    <div
      ref={rootRef}
      style={{ "--lift": `${lift}px` } as React.CSSProperties}
      // durante a abertura em vídeo: acima dela e do botão "Pular animação"
      className="fixed right-3 bottom-[max(var(--base),var(--lift))] z-[45] [--base:calc(1.25rem+env(safe-area-inset-bottom))] [--w:calc(100vw-5.5rem)] motion-safe:[body:has(video[data-intro])_&]:z-[255] motion-safe:[body:has(video[data-intro])_&]:[--base:4.5rem] sm:right-5 sm:[--w:22rem]"
    >
      {/* depois do sorteio, o src só muda por código, em go() */}
      <audio
        ref={audioRef}
        src={list[0].audio}
        preload="none"
        onPlay={() => setPlaying(true)}
        onPause={() => setPlaying(false)}
        onLoadedMetadata={(e) => {
          if (!firstPlayRef.current) return
          firstPlayRef.current = false
          if (list[0].startAt) e.currentTarget.currentTime = list[0].startAt
        }}
        onEnded={() => go(1)}
        onTimeUpdate={(e) => setTime(e.currentTarget.currentTime)}
        onDurationChange={(e) => setDuration(Number.isFinite(e.currentTarget.duration) ? e.currentTarget.duration : 0)}
      />

      <style>{PANEL_CSS}</style>
      <div
        id="trilha-painel"
        role="group"
        aria-label="Controles da trilha sonora"
        inert={!open}
        data-open={open ?? undefined}
        style={{ bottom: panelLift, transformOrigin: `calc(100% + ${8 + BALL / 2}px) calc(100% - ${BALL / 2 - panelLift}px)` }}
        className="trilha-painel absolute right-16 w-(--w) rounded-[2rem] border border-amber-500/30 bg-black px-3 py-2 text-amber-50 shadow-2xl shadow-black/60"
      >
        <div className="flex items-center gap-2">
          <p className="min-w-0 flex-1">
            <span className="block truncate text-sm font-semibold">{track.title}</span>
            {track.artist && <span className="block truncate text-xs text-amber-200/60">{track.artist}</span>}
          </p>
          <button type="button" onClick={close} aria-label="Fechar controles da trilha" className={control}>
            <X className="size-5" />
          </button>
        </div>
        <div className="flex items-center justify-between">
          <button type="button" onClick={() => go(-1)} aria-label="Música anterior" className={control}>
            <SkipBack className="size-5" />
          </button>
          <button type="button" onClick={() => seek(time - 10)} aria-label="Voltar 10 segundos" className={control}>
            <RotateCcw className="size-5" />
          </button>
          <button
            type="button"
            onClick={() => (playing ? audioRef.current?.pause() : play())}
            aria-label={playing ? "Pausar" : "Tocar"}
            className={`grid size-11 flex-none place-items-center rounded-full bg-amber-500 text-stone-950 transition-colors hover:bg-amber-400 ${focus}`}
          >
            {playing ? <Pause className="size-5 fill-current" /> : <Play className="size-5 translate-x-0.5 fill-current" />}
          </button>
          <button type="button" onClick={() => seek(time + 10)} aria-label="Avançar 10 segundos" className={control}>
            <RotateCw className="size-5" />
          </button>
          <button type="button" onClick={() => go(1)} aria-label="Próxima música" className={control}>
            <SkipForward className="size-5" />
          </button>
        </div>
        <div className="flex items-center gap-2 text-[11px] tabular-nums text-amber-200/60">
          <span>{fmt(time)}</span>
          <input
            type="range"
            min={0}
            max={duration || 1}
            step="any"
            value={Math.min(time, duration || 1)}
            onChange={(e) => seek(Number(e.target.value))}
            aria-label="Progresso da música"
            aria-valuetext={`${fmt(time)} de ${fmt(duration)}`}
            className={`${range} flex-1`}
          />
          <span>{fmt(duration)}</span>
        </div>
        <label className="flex items-center gap-2 pr-2 text-amber-200/60">
          <Volume2 className="size-4 flex-none" aria-hidden="true" />
          <input
            type="range"
            min={0}
            max={1}
            step={0.05}
            value={volume}
            onChange={(e) => setVolume(Number(e.target.value))}
            aria-label="Volume"
            className={`${range} flex-1`}
          />
        </label>
      </div>

      {!unlocked && !open && (
        <p
          role="status"
          className="pointer-events-none absolute right-[4.25rem] top-1/2 flex -translate-y-1/2 items-center gap-2 whitespace-nowrap rounded-full border border-amber-500/40 bg-black/90 px-4 py-2 text-sm font-semibold text-amber-100 shadow-xl shadow-black/50"
        >
          <span aria-hidden="true" className="flex h-3 items-end gap-0.5">
            {[0, 200, 400].map((delay) => (
              <span key={delay} style={{ animationDelay: `${delay}ms` }} className="h-full w-0.5 rounded-full bg-amber-400 motion-safe:animate-pulse" />
            ))}
          </span>
          Toque para ouvir a trilha
        </p>
      )}

      <button
        ref={ballRef}
        type="button"
        onClick={() => setOpen(!open)}
        aria-label={open ? "Recolher a trilha sonora" : "Abrir a trilha sonora"}
        aria-expanded={!!open}
        aria-controls="trilha-painel"
        style={{ width: BALL, height: BALL }}
        className={`relative block rounded-full bg-black shadow-xl shadow-black/60 ring-1 ring-amber-500/50 ${focus}`}
      >
        {!unlocked && <span aria-hidden="true" className="absolute inset-0 rounded-full border border-amber-400 motion-safe:animate-ping" />}
        <span
          aria-hidden="true"
          style={{ animationPlayState: playing ? "running" : "paused" }}
          className="absolute inset-1 grid animate-spin place-items-center overflow-hidden rounded-full border border-white/10 [animation-duration:6s] motion-reduce:animate-none"
        >
          {track.image ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={track.image} alt="" className="h-full w-full object-cover" />
          ) : (
            <Music2 className="size-6 text-amber-400" />
          )}
        </span>
      </button>
    </div>
  )
}
