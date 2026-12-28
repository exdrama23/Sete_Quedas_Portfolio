"use client"

import { useEffect, useMemo, useRef, useState } from "react"
import Link from "next/link"
import {
  Disc3,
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
import { navItems } from "@/data/navigation"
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

function Cover({ src, className }: { src: string; className: string }) {
  return src ? (
    // eslint-disable-next-line @next/next/no-img-element
    <img src={src} alt="" loading="lazy" decoding="async" className={`object-cover ${className}`} />
  ) : (
    <span className={`grid place-items-center bg-[#282828] text-[#b3b3b3] ${className}`}>
      <Disc3 className="size-1/2" />
    </span>
  )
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
  const [filter, setFilter] = useState<string | null>(null)

  const safeActive = songs.length ? Math.min(active, songs.length - 1) : 0
  const current = songs[safeActive] ?? null

  const styles = useMemo(
    () => Array.from(new Set(songs.map((s) => s.style).filter(Boolean))),
    [songs],
  )
  const activeFilter = filter && styles.includes(filter) ? filter : null
  const visible = songs
    .map((song, index) => ({ song, index }))
    .filter(({ song }) => !activeFilter || song.style === activeFilter)
  const recommended = visible.filter(({ song }) => song.audio)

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
    shouldPlay.current = true
    if (i !== safeActive) setActive(i)
    const el = audioRef.current
    if (!el) return
    if (!songs[i].audio) {
      el.pause()
      setPlaying(false)
      setError("Esta faixa ainda não tem áudio.")
      return
    }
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

  const seek = (value: number) => {
    const el = audioRef.current
    if (!el) return
    el.currentTime = value
    setTime(value)
  }

  const pick = (index: number) => {
    if (index === safeActive && playing) pause()
    else playIndex(index)
  }

  const renderCard = ({ song, index }: { song: Song; index: number }, className = "") => {
    const isActive = index === safeActive
    const isPlaying = isActive && playing
    return (
      <button
        key={song.id}
        type="button"
        onClick={() => pick(index)}
        aria-label={`${isPlaying ? "Pausar" : "Tocar"} ${song.title}`}
        title={song.description || undefined}
        className={`group min-w-0 rounded-lg bg-[#181818] p-3 text-left transition-colors hover:bg-[#282828] focus-visible:outline-2 focus-visible:outline-[#1ed760] ${className}`}
      >
        <span className="relative block aspect-square w-full">
          <Cover src={song.image} className="h-full w-full rounded-md shadow-lg shadow-black/50" />
          <span
            className={`absolute bottom-2 right-2 grid size-11 place-items-center rounded-full bg-[#1ed760] text-black shadow-xl shadow-black/50 transition-all duration-200 group-hover:translate-y-0 group-hover:opacity-100 group-focus-visible:opacity-100 ${
              isPlaying ? "opacity-100" : "translate-y-2 opacity-0"
            }`}
          >
            {isPlaying ? <Pause className="size-5 fill-current" /> : <Play className="size-5 translate-x-0.5 fill-current" />}
          </span>
        </span>
        <span className={`mt-3 block truncate text-sm font-bold ${isActive ? "text-[#1ed760]" : "text-white"}`}>
          {song.title}
        </span>
        <span className="mt-1 block truncate text-xs text-[#b3b3b3]">{song.artist}</span>
      </button>
    )
  }

  const pill = (on: boolean) =>
    `flex-none whitespace-nowrap rounded-full px-4 py-1.5 text-sm font-medium transition-colors ${
      on ? "bg-[#1ed760] text-black" : "bg-[#2a2a2a] text-white hover:bg-[#3a3a3a]"
    }`

  return (
    <section className="min-h-screen bg-[#121212] text-white">
      <aside className="fixed bottom-22 left-0 top-19 z-20 hidden w-72 flex-col gap-2 bg-black p-2 lg:flex">
        <nav aria-label="Navegação lateral" className="rounded-lg bg-[#121212] p-3">
          {navItems.map((item) => (
            <Link
              key={item.id}
              href={item.path}
              aria-current={item.id === "musicas" ? "page" : undefined}
              className={`block rounded-md px-3 py-1.5 text-sm font-bold transition-colors hover:text-white ${
                item.id === "musicas" ? "text-white" : "text-[#b3b3b3]"
              }`}
            >
              {item.label}
            </Link>
          ))}
        </nav>
        <div className="flex min-h-0 flex-1 flex-col rounded-lg bg-[#121212] p-3">
          <p className="px-3 pb-3 pt-1 text-sm font-bold">Sua biblioteca</p>
          <ul className="min-h-0 flex-1 overflow-y-auto">
            {songs.map((song, i) => (
              <li key={song.id}>
                <button
                  type="button"
                  onClick={() => pick(i)}
                  aria-label={`${i === safeActive && playing ? "Pausar" : "Tocar"} ${song.title}`}
                  className="flex w-full items-center gap-3 rounded-md p-2 text-left transition-colors hover:bg-[#282828]"
                >
                  <Cover src={song.image} className="size-10 flex-none rounded" />
                  <span className="min-w-0">
                    <span className={`block truncate text-sm font-medium ${i === safeActive ? "text-[#1ed760]" : "text-white"}`}>
                      {song.title}
                    </span>
                    <span className="block truncate text-xs text-[#b3b3b3]">{song.artist}</span>
                  </span>
                </button>
              </li>
            ))}
          </ul>
        </div>
      </aside>

      <div className={`px-4 pt-24 sm:px-6 lg:ml-72 ${current ? "pb-10" : "pb-16"}`}>
        <div className="-mx-4 flex gap-2 overflow-x-auto px-4 pb-1 [scrollbar-width:none] sm:mx-0 sm:px-0">
          {[null, ...styles].map((style) => (
            <button
              key={style ?? "tudo"}
              type="button"
              onClick={() => {
                setFilter(style)
                setLayoutId("fileiras")
              }}
              aria-pressed={layoutId === "fileiras" && activeFilter === style}
              className={pill(layoutId === "fileiras" && activeFilter === style)}
            >
              {style ?? "Tudo"}
            </button>
          ))}
        </div>

        <div className="mt-6 flex flex-col gap-4 xl:flex-row xl:items-end xl:justify-between">
          <div>
            <p className="text-xs font-semibold text-[#b3b3b3]">Sete Quedas · Acervo sonoro</p>
            <h1 className="mt-1 text-3xl font-extrabold tracking-tight sm:text-4xl">Músicas</h1>
          </div>
          <div className="flex gap-2 overflow-x-auto [scrollbar-width:none]" aria-label="Organizar discos" role="group">
            {LAYOUTS.map((l) => (
              <button
                key={l.id}
                type="button"
                onClick={() => setLayoutId(l.id)}
                aria-pressed={l.id === layoutId}
                title={l.hint}
                className={`flex-none rounded-full border px-3 py-1 text-xs font-semibold transition-colors ${
                  l.id === layoutId
                    ? "border-white text-white"
                    : "border-transparent text-[#b3b3b3] hover:text-white"
                }`}
              >
                {l.id === "fileiras" ? "Grade" : l.label}
              </button>
            ))}
          </div>
        </div>

        {songs.length === 0 ? (
          <div className="mt-8 rounded-lg bg-[#181818] px-6 py-24 text-center">
            <Disc3 className="mx-auto size-10 text-[#b3b3b3]" />
            <p className="mt-4 text-[#b3b3b3]">Nenhuma música publicada com direitos confirmados.</p>
          </div>
        ) : layoutId === "fileiras" ? (
          <>
            {recommended.length > 0 && (
              <>
                <h2 className="mt-8 text-2xl font-bold tracking-tight">Recomendado para hoje</h2>
                <div className="-mx-4 mt-4 flex snap-x scroll-px-4 gap-3 overflow-x-auto px-4 pb-2 [scrollbar-width:thin] sm:mx-0 sm:scroll-px-0 sm:px-0">
                  {recommended.map((entry) => renderCard(entry, "w-40 flex-none snap-start sm:w-48"))}
                </div>
              </>
            )}
            <h2 className="mt-8 text-2xl font-bold tracking-tight">Álbuns com as músicas que você adora</h2>
            <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4 xl:grid-cols-5 2xl:grid-cols-6">
              {visible.map((entry) => renderCard(entry))}
            </div>
          </>
        ) : (
          <div className="mt-8">
            <p className="text-sm text-[#b3b3b3]">{layout.hint}</p>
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
              color="#ffffff"
              frame={false}
              fontHref="https://fonts.googleapis.com/css2?family=Instrument+Serif&family=Inter:wght@400;600;800&family=Oswald:wght@600;700&display=swap"
              hint="Clique no disco para tocar · arraste para navegar"
              ariaLabel="Discos de músicas do Sete Quedas"
              onIndexChange={(i) => setActive(i)}
              onSelect={(_item, i) => pick(i)}
              {...layout.props}
            />
          </div>
        )}

        {current && (current.style || current.year || current.description) && (
          <div className="mt-10 rounded-lg bg-[#181818] p-4">
            <h2 className="text-base font-bold">Sobre a faixa</h2>
            <p className="mt-1 text-xs font-semibold text-[#b3b3b3]">
              {[current.title, current.style, current.year].filter(Boolean).join(" · ")}
            </p>
            {current.description && (
              <p className="mt-2 max-w-2xl text-sm leading-relaxed text-[#b3b3b3]">{current.description}</p>
            )}
          </div>
        )}

        <p className="mt-6 text-xs text-[#b3b3b3]">
          {items.length} faixas em exibição. O professor adiciona e autoriza as músicas no painel
          (aba Músicas).
        </p>
      </div>

      {current && (
        <div className="fixed inset-x-0 bottom-0 z-30 border-t border-white/10 bg-[#181818] px-3 pb-[max(0.5rem,env(safe-area-inset-bottom))] pt-2 lg:h-22 lg:bg-black lg:px-4">
          <audio
            ref={audioRef}
            src={current.audio || undefined}
            preload="metadata"
            onPlay={() => setPlaying(true)}
            onPause={() => setPlaying(false)}
            onEmptied={() => {
              setTime(0)
              setDuration(0)
            }}
            onTimeUpdate={(e) => setTime(e.currentTarget.currentTime)}
            onLoadedMetadata={(e) => setDuration(e.currentTarget.duration)}
            onEnded={() => playIndex(safeActive + 1)}
            onError={() => {
              setPlaying(false)
              setError("Não foi possível carregar o áudio desta faixa. Verifique a URL no painel.")
            }}
          />

          <div className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-x-3 gap-y-1 lg:h-full lg:grid-cols-[minmax(0,1fr)_minmax(0,2fr)_minmax(0,1fr)]">
            <div className="flex min-w-0 items-center gap-3">
              <Cover src={current.image} className="size-12 flex-none rounded" />
              <div className="min-w-0">
                <p className="truncate text-sm font-semibold">{current.title}</p>
                <p className={`truncate text-xs ${error ? "text-rose-400" : "text-[#b3b3b3]"}`} role="status">
                  {error ?? current.artist}
                </p>
              </div>
            </div>

            <div className="contents lg:flex lg:flex-col lg:items-center lg:gap-1">
              <div className="flex items-center gap-1 sm:gap-3">
                <button
                  type="button"
                  onClick={() => playIndex(safeActive - 1)}
                  aria-label="Faixa anterior"
                  className="grid size-9 place-items-center text-[#b3b3b3] transition-colors hover:text-white"
                >
                  <SkipBack className="size-5 fill-current" />
                </button>
                <button
                  type="button"
                  onClick={toggle}
                  disabled={!current.audio}
                  aria-label={playing ? "Pausar" : "Tocar"}
                  className="grid size-10 place-items-center rounded-full bg-white text-black transition-transform hover:scale-105 active:scale-95 disabled:opacity-40 disabled:hover:scale-100"
                >
                  {playing ? <Pause className="size-5 fill-current" /> : <Play className="size-5 translate-x-0.5 fill-current" />}
                </button>
                <button
                  type="button"
                  onClick={() => playIndex(safeActive + 1)}
                  aria-label="Próxima faixa"
                  className="grid size-9 place-items-center text-[#b3b3b3] transition-colors hover:text-white"
                >
                  <SkipForward className="size-5 fill-current" />
                </button>
              </div>

              <div className="col-span-2 flex w-full items-center gap-2 text-[11px] tabular-nums text-[#b3b3b3]">
                <span className="w-9 text-right">{fmt(time)}</span>
                <input
                  type="range"
                  min={0}
                  max={duration > 0 ? duration : 0}
                  step={0.1}
                  value={Math.min(time, duration || 0)}
                  onChange={(e) => seek(Number(e.target.value))}
                  aria-label="Progresso da faixa"
                  className="h-1 flex-1 cursor-pointer accent-[#1ed760]"
                />
                <span className="w-9">{fmt(duration)}</span>
              </div>
            </div>

            <div className="hidden items-center justify-end gap-2 lg:flex">
              <button
                type="button"
                onClick={() => setMuted((m) => !m)}
                aria-label={muted ? "Ativar som" : "Silenciar"}
                className="grid size-9 place-items-center text-[#b3b3b3] transition-colors hover:text-white"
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
                className="h-1 w-24 cursor-pointer accent-[#1ed760]"
              />
            </div>
          </div>
        </div>
      )}
    </section>
  )
}
