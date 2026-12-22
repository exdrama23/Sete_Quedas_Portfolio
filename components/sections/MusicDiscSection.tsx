"use client"

import { useEffect, useMemo, useRef, useState } from "react"
import { AnimatePresence, motion } from "framer-motion"
import {
  Disc3,
  Music,
  Pause,
  Play,
  SkipBack,
  SkipForward,
  Volume2,
  VolumeX,
} from "lucide-react"

import DiscCascadeCarousel, {
  type DiscCascadeItem,
} from "@/components/ui/disc-cascade-carousel"
import { useSiteSongs } from "@/lib/use-site-content"
import type { Song } from "@/lib/site-content"

/* --------------------------------------------------------- 4 organizações */

type LayoutId = "cascata" | "fileiras" | "constelacao" | "compacto"

type Layout = {
  id: LayoutId
  label: string
  hint: string
  props: {
    spacing: number
    rise: number
    depth: number
    yaw: number
    fan: number
    tilt: number
    roll: number
    spin: number
  }
}

const LAYOUTS: Layout[] = [
  {
    id: "fileiras",
    label: "Fileiras",
    hint: "Discos em fileiras de quatro, como um acervo na prateleira.",
    props: { spacing: 1.02, rise: 0.24, depth: 0.42, yaw: 22, fan: -10, tilt: -6, roll: 110, spin: 24 },
  },
  {
    id: "cascata",
    label: "Cascata",
    hint: "A fila sobe na diagonal e vem em direção a você.",
    props: { spacing: 1.02, rise: 0.24, depth: 0.42, yaw: 22, fan: -10, tilt: -6, roll: 110, spin: 24 },
  },
  {
    id: "constelacao",
    label: "Constelação",
    hint: "Cada disco flutua em sua própria órbita.",
    props: { spacing: 0.9, rise: 0.48, depth: 0.62, yaw: 34, fan: 6, tilt: -14, roll: 36, spin: 40 },
  },
  {
    id: "compacto",
    label: "Compacto",
    hint: "Pilha curta e densa, feita para telas pequenas.",
    props: { spacing: 0.52, rise: 0.1, depth: 0.14, yaw: 0, fan: 0, tilt: 0, roll: 180, spin: 9 },
  },
]

/* -------------------------------------------------------------- helpers */

const fmt = (s: number) => {
  if (!Number.isFinite(s) || s <= 0) return "0:00"
  const m = Math.floor(s / 60)
  const sec = Math.floor(s % 60)
  return `${m}:${String(sec).padStart(2, "0")}`
}

function toDisc(song: Song, i: number): DiscCascadeItem {
  return {
    title: song.title,
    src: song.image || undefined,
    alt: `${song.title} — ${song.artist}`,
    labelStyle: i % 2 === 0 ? "arc" : "block",
    credits: [
      { label: "Artista", value: song.artist },
      { label: "Ano", value: song.year || "—" },
      { label: "Estilo", value: song.style || "Capoeira" },
    ],
    fine: [song.artist, song.style].filter(Boolean).join(" · "),
  }
}

/* ---------------------------------------------------------------- view */

export default function MusicDiscSection() {
  const allSongs = useSiteSongs()
  const songs = useMemo(
    () => allSongs.filter((s) => s.published && s.rights),
    [allSongs],
  )
  const items = useMemo(() => songs.map(toDisc), [songs])

  const [layoutId, setLayoutId] = useState<LayoutId>("fileiras")
  const layout = LAYOUTS.find((l) => l.id === layoutId) ?? LAYOUTS[0]

  const audioRef = useRef<HTMLAudioElement | null>(null)
  const shouldPlay = useRef(false)
  const [active, setActive] = useState(0)
  const [playing, setPlaying] = useState(false)
  const [time, setTime] = useState(0)
  const [duration, setDuration] = useState(0)
  const [volume, setVolume] = useState(0.85)
  const [muted, setMuted] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [hovered, setHovered] = useState<number | null>(null)
  // Só mostra a arte no fundo depois que o visitante escolhe/toca uma faixa.
  const [engaged, setEngaged] = useState(false)

  const safeActive = songs.length ? Math.min(active, songs.length - 1) : 0
  const current = songs[safeActive] ?? null

  // Arte do disco em destaque (hover ou faixa atual) vira o fundo da seção.
  // Sem seleção, fica o palco default (escuro com leve textura).
  const bgSong =
    hovered !== null ? songs[hovered] : engaged ? songs[safeActive] : null

  // Troca de faixa mantém o estado de reprodução.
  useEffect(() => {
    const el = audioRef.current
    if (!el) return
    el.volume = volume
    el.muted = muted
    if (shouldPlay.current && current?.audio) {
      el.play().catch(() => {
        setPlaying(false)
        setError("Toque em play para liberar o áudio do navegador.")
      })
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [safeActive])

  useEffect(() => {
    if (audioRef.current) audioRef.current.volume = volume
  }, [volume])
  useEffect(() => {
    if (audioRef.current) audioRef.current.muted = muted
  }, [muted])

  const playIndex = (index: number) => {
    if (!songs.length) return
    const i = ((index % songs.length) + songs.length) % songs.length
    setError(null)
    setEngaged(true)
    shouldPlay.current = true
    if (i !== safeActive) setActive(i)
    const el = audioRef.current
    if (!el) return
    const run = () => {
      el.play()
        .then(() => setPlaying(true))
        .catch(() => {
          setPlaying(false)
          setError("Não foi possível tocar. Toque no play para tentar novamente.")
        })
    }
    if (i === safeActive) run()
    else window.setTimeout(run, 30)
  }

  const pause = () => {
    shouldPlay.current = false
    audioRef.current?.pause()
    setPlaying(false)
  }

  const toggle = () => {
    if (playing) pause()
    else playIndex(safeActive)
  }

  const next = () => playIndex(safeActive + 1)
  const prev = () => {
    const el = audioRef.current
    if (el && el.currentTime > 3) {
      el.currentTime = 0
      return
    }
    playIndex(safeActive - 1)
  }

  const seek = (value: number) => {
    const el = audioRef.current
    if (!el) return
    el.currentTime = value
    setTime(value)
  }

  return (
    <section className="relative isolate overflow-hidden bg-stone-950">
      {/* Fundo: palco default + arte do disco em destaque (sem degradê de cores) */}
      <div className="pointer-events-none absolute inset-0 -z-10" aria-hidden="true">
        {/* palco default quando nada está selecionado */}
        <div className="absolute inset-0 bg-stone-950" />
        <div className="absolute left-1/2 top-1/2 aspect-square w-[min(120vw,900px)] -translate-x-1/2 -translate-y-1/2 rounded-full border border-white/[0.04]" />
        <div className="absolute left-1/2 top-1/2 aspect-square w-[min(78vw,560px)] -translate-x-1/2 -translate-y-1/2 rounded-full border border-white/[0.03]" />
        <div
          className="absolute inset-0 opacity-[0.05] mix-blend-soft-light"
          style={{
            backgroundImage:
              "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='180' height='180'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.85' numOctaves='2' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E\")",
          }}
        />
        <AnimatePresence initial={false}>
          {bgSong && (
            <motion.div
              key={bgSong.id}
              initial={{ opacity: 0 }}
              animate={{ opacity: 0.75 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.7, ease: "easeOut" }}
              className="absolute inset-0 bg-cover bg-center"
              style={{
                backgroundImage: bgSong.image ? `url(${bgSong.image})` : undefined,
                filter: "blur(3px) saturate(0.85)",
              }}
            />
          )}
        </AnimatePresence>
        <div className={`absolute inset-0 transition-colors duration-700 ${bgSong ? "bg-stone-950/60" : "bg-stone-950/20"}`} />
      </div>

      <div className="relative mx-auto max-w-[1500px] px-4 pb-16 pt-28 sm:px-6 sm:pt-32">
        <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.35em] text-amber-500">
              Sete Quedas · Acervo sonoro
            </p>
            <h1 className="mt-4 font-display text-4xl font-bold tracking-tight text-amber-50 sm:text-6xl">
              Músicas
            </h1>
            <div className="mt-5 h-1 w-16 rounded-full bg-amber-500" />
            <p className="mt-5 max-w-xl text-sm leading-relaxed text-stone-400">
              Gire os discos, escolha uma faixa e ouça. Clique no disco para tocar; arraste,
              use as setas ou o índice para navegar.
            </p>
          </div>

          {/* Botão de 4 organizações — sem container */}
          <div className="w-full max-w-xl p-2 lg:w-auto">
            <p className="px-2 pb-2 pt-1 text-[10px] font-semibold uppercase tracking-[0.22em] text-stone-500">
              Organizar discos
            </p>
            <div className="grid grid-cols-2 gap-1.5 sm:grid-cols-4">
              {LAYOUTS.map((l) => {
                const on = l.id === layoutId
                return (
                  <button
                    key={l.id}
                    type="button"
                    onClick={() => setLayoutId(l.id)}
                    aria-pressed={on}
                    title={l.hint}
                    className={`rounded-xl px-3 py-2.5 text-xs font-semibold transition-all ${
                      on
                        ? "bg-amber-500 text-stone-950 shadow-lg shadow-amber-500/20"
                        : "border border-stone-700/50 bg-transparent text-stone-300 hover:border-amber-500/60 hover:text-amber-200"
                    }`}
                  >
                    {l.label}
                  </button>
                )
              })}
            </div>
            <p className="px-2 pt-2 text-[11px] leading-snug text-stone-500">{layout.hint}</p>
          </div>
        </div>

        {songs.length === 0 ? (
          <div className="mt-12 rounded-3xl border border-stone-800 bg-stone-900/60 px-6 py-24 text-center">
            <Disc3 className="mx-auto size-10 text-stone-600" />
            <p className="mt-4 text-stone-400">Nenhuma música publicada com direitos confirmados.</p>
          </div>
        ) : layoutId === "fileiras" ? (
          <div className="mt-10 grid grid-cols-2 gap-x-4 gap-y-8 sm:grid-cols-3 lg:grid-cols-4">
            {songs.map((song, i) => {
              const isActive = i === safeActive
              const isPlaying = isActive && playing
              return (
                <button
                  key={song.id}
                  type="button"
                  onClick={() => (isPlaying ? pause() : playIndex(i))}
                  onMouseEnter={() => setHovered(i)}
                  onMouseLeave={() => setHovered(null)}
                  onFocus={() => setHovered(i)}
                  onBlur={() => setHovered(null)}
                  aria-label={`${isPlaying ? "Pausar" : "Tocar"} ${song.title}`}
                  className="group flex flex-col items-center text-left"
                >
                  <span className="relative block aspect-square w-full overflow-hidden rounded-full shadow-2xl shadow-black/50 ring-1 ring-stone-700/70 transition-transform duration-300 group-hover:scale-[1.03]">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={song.image}
                      alt=""
                      loading="lazy"
                      decoding="async"
                      className={`h-full w-full object-cover ${isPlaying ? "animate-[spin_16s_linear_infinite]" : ""}`}
                    />
                    <span className="pointer-events-none absolute inset-0 grid place-items-center">
                      <span className="size-[17%] rounded-full bg-stone-950/85 ring-2 ring-stone-700" />
                    </span>
                    <span className="absolute inset-0 grid place-items-center bg-black/30 opacity-0 transition-opacity duration-200 group-hover:opacity-100">
                      <span className="grid size-11 place-items-center rounded-full bg-amber-500 text-stone-950 shadow-lg shadow-black/40">
                        {isPlaying ? <Pause className="size-5" /> : <Play className="size-5 translate-x-0.5" />}
                      </span>
                    </span>
                    {isActive && <span className="pointer-events-none absolute inset-0 rounded-full ring-2 ring-amber-500/70" />}
                  </span>
                  <span className="mt-3 w-full text-center">
                    <span className="block truncate text-[13px] font-semibold text-amber-50">{song.title}</span>
                    <span className="block truncate text-[11px] text-stone-500">{song.artist}</span>
                    <span className={`mt-0.5 block text-[10px] uppercase tracking-wide ${isPlaying ? "text-amber-500" : "text-transparent"}`}>
                      Tocando
                    </span>
                  </span>
                </button>
              )
            })}
          </div>
        ) : (
          <div className="mt-10">
            <DiscCascadeCarousel
              items={items}
              height="clamp(500px, 74svh, 760px)"
              brand="SETE QUEDAS"
              nav={[{ label: "Músicas" }]}
              indexLabel="Faixas"
              defaultIndex={0}
              loop
              autoplay={0}
              background="transparent"
              color="#eceae4"
              frame={false}
              fontHref="https://fonts.googleapis.com/css2?family=Instrument+Serif&family=Inter:wght@400;600;800&family=Oswald:wght@600;700&display=swap"
              hint="Clique no disco para tocar · arraste para navegar"
              ariaLabel="Discos de músicas do Sete Quedas"
              onIndexChange={(i) => {
                // navegar pelos discos troca a faixa (retoma se estava tocando)
                setEngaged(true)
                setActive(i)
              }}
              onSelect={(_item, i) => {
                if (i === safeActive && playing) pause()
                else playIndex(i)
              }}
              {...layout.props}
            />
          </div>
        )}

        {/* Player */}
        {current && (
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.15 }}
            className="relative z-10 mt-6"
          >
            <audio
              ref={audioRef}
              src={current.audio}
              preload="metadata"
              onPlay={() => setPlaying(true)}
              onPause={() => setPlaying(false)}
              onTimeUpdate={(e) => setTime(e.currentTarget.currentTime)}
              onLoadedMetadata={(e) => setDuration(e.currentTarget.duration)}
              onEnded={() => playIndex(safeActive + 1)}
              onError={() => {
                setPlaying(false)
                setError("Não foi possível carregar o áudio desta faixa. Verifique a URL no painel.")
              }}
            />

            <div className="flex flex-col gap-3 lg:flex-row lg:items-center">
              <div className="flex min-w-0 items-center gap-3 lg:w-[30%]">
                <span className="relative size-12 flex-none overflow-hidden rounded-full ring-1 ring-stone-700">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={current.image} alt="" decoding="async" className="h-full w-full object-cover" />
                  <span className="absolute inset-0 grid place-items-center bg-black/35 text-white">
                    {playing ? <Music className="size-4 animate-pulse" /> : <Disc3 className="size-4" />}
                  </span>
                </span>
                <div className="min-w-0">
                  <p className="truncate text-sm font-semibold text-amber-50">{current.title}</p>
                  <p className="truncate text-xs text-stone-400">{current.artist}</p>
                  {error && <p className="truncate text-[11px] text-rose-400">{error}</p>}
                </div>
              </div>

              <div className="flex flex-1 flex-col gap-2">
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => playIndex(safeActive - 1)}
                    aria-label="Faixa anterior"
                    className="grid size-9 place-items-center rounded-full border border-stone-700 text-stone-300 transition-colors hover:border-amber-500 hover:text-amber-300"
                  >
                    <SkipBack className="size-4" />
                  </button>
                  <button
                    type="button"
                    onClick={toggle}
                    aria-label={playing ? "Pausar" : "Tocar"}
                    className="grid size-11 place-items-center rounded-full bg-amber-500 text-stone-950 shadow-lg shadow-amber-500/25 transition-transform hover:scale-105 active:scale-95"
                  >
                    {playing ? <Pause className="size-5" /> : <Play className="size-5 translate-x-0.5" />}
                  </button>
                  <button
                    type="button"
                    onClick={() => playIndex(safeActive + 1)}
                    aria-label="Próxima faixa"
                    className="grid size-9 place-items-center rounded-full border border-stone-700 text-stone-300 transition-colors hover:border-amber-500 hover:text-amber-300"
                  >
                    <SkipForward className="size-4" />
                  </button>

                  <span className="ml-1 hidden w-10 text-right text-[11px] tabular-nums text-stone-500 sm:inline">
                    {fmt(time)}
                  </span>
                  <input
                    type="range"
                    min={0}
                    max={duration > 0 ? duration : 0}
                    step={0.1}
                    value={Math.min(time, duration || 0)}
                    onChange={(e) => seek(Number(e.target.value))}
                    aria-label="Progresso da faixa"
                    className="h-1.5 flex-1 cursor-pointer accent-amber-500"
                  />
                  <span className="w-10 text-[11px] tabular-nums text-stone-500">{fmt(duration)}</span>
                </div>
                <p className="truncate text-[11px] text-stone-500 lg:pl-[92px]">
                  {current.style} · {current.year} · {current.description}
                </p>
              </div>

              <div className="flex items-center gap-2 lg:w-[16%] lg:justify-end">
                <button
                  type="button"
                  onClick={() => setMuted((m) => !m)}
                  aria-label={muted ? "Ativar som" : "Silenciar"}
                  className="grid size-9 place-items-center rounded-full text-stone-400 transition-colors hover:text-amber-300"
                >
                  {muted ? <VolumeX className="size-4" /> : <Volume2 className="size-4" />}
                </button>
                <input
                  type="range"
                  min={0}
                  max={1}
                  step={0.01}
                  value={muted ? 0 : volume}
                  onChange={(e) => {
                    setVolume(Number(e.target.value))
                    setMuted(false)
                  }}
                  aria-label="Volume"
                  className="h-1.5 w-24 cursor-pointer accent-amber-500"
                />
              </div>
            </div>
          </motion.div>
        )}

        <p className="mt-6 text-center text-xs text-stone-600">
          {items.length} faixas em exibição. O professor adiciona e autoriza as músicas no painel
          (aba Músicas).
        </p>
      </div>
    </section>
  )
}
