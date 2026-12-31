"use client"

import { useEffect, useMemo, useRef, useState, useSyncExternalStore, type CSSProperties } from "react"
import { ArrowDownWideNarrow, ArrowUp, ListFilter } from "lucide-react"

import GalleryLightbox, { type LightboxPhoto } from "@/components/ui/gallery-lightbox"
import type { GalleryFolderDTO } from "@/lib/gallery-types"
import { optimizedImage } from "@/lib/image"
import { distribute, masonryColumns, subscribeResize, useImageRatios } from "@/lib/use-image-ratios"
import { useGalleryFolders } from "@/lib/use-site-content"

const VIEWS = [
  { id: "vertical", label: "Vertical" },
  { id: "horizontal", label: "Horizontal" },
  { id: "pastas", label: "Pastas" },
  { id: "data", label: "Data" },
] as const

type View = (typeof VIEWS)[number]["id"]

const day = (date: string) => new Date(date).toLocaleDateString("pt-BR", { timeZone: "America/Maceio" })
const month = (date: string) => new Date(date).toLocaleDateString("pt-BR", { month: "long", year: "numeric", timeZone: "America/Maceio" })

// --top: navegação do site + barra de vistas. --rope: folga para a corda do rodapé.
const CSS = `
.gq{--amber:#E0A800;--rope:44px;--bar:62px;--top:calc(var(--nav) + var(--bar))}
.gq-tile{position:relative;display:block;flex:none;overflow:hidden;background:#141416;opacity:0;transform:translateY(16px);transition:opacity .3s ease,transform .3s ease}
.gq-tile[data-in]{opacity:1;transform:none}
.gq-tile:focus-visible{outline:2px solid var(--amber);outline-offset:-2px}
.gq-tile img{width:100%;height:100%;object-fit:cover;transition:transform .5s ease}
.gq-cap{position:absolute;inset:auto 0 0 0;padding:12px;text-align:left;background:linear-gradient(to top,rgba(0,0,0,.75),transparent);transform:translateY(100%);opacity:0;transition:transform .3s,opacity .3s}
@media(hover:hover){.gq-tile:hover img{transform:scale(1.05)}.gq-tile:hover .gq-cap{transform:none;opacity:1}}
.gq-row{display:flex;gap:4px;height:var(--rowh)}
.gq-row .gq-tile{height:100%;width:calc(var(--rowh) * var(--ratio));transform:none}
.gq-stage{position:sticky;top:var(--top);height:var(--stage);overflow:hidden;padding:4px 0}
.gq-strip{overflow-x:auto;height:var(--stage);scroll-snap-type:x proximity;scroll-padding:0 4px;scrollbar-color:var(--amber) transparent}
.gq-strip .gq-tile{scroll-snap-align:start}
.gq-rows{display:flex;flex-direction:column;gap:4px;width:max-content;padding:0 4px}
@media(prefers-reduced-motion:reduce){.gq *{transition-duration:.01ms!important}}
`

// testFolders: só para a rota temporária /teste-galeria.
export default function GaleriaSection({ testFolders }: { testFolders?: GalleryFolderDTO[] } = {}) {
  const fetched = useGalleryFolders()
  const folders = testFolders ?? fetched.folders
  const error = testFolders ? false : fetched.error
  const width = useSyncExternalStore(subscribeResize, () => window.innerWidth, () => 0)
  const nav = useSyncExternalStore(subscribeResize, () => document.querySelector("nav")?.offsetHeight ?? 72, () => 72)
  const mobile = width < 768

  const [chosenView, setView] = useState<View | null>(null)
  const [folder, setFolder] = useState<string | null>(null)
  const [newest, setNewest] = useState(true)
  const [menu, setMenu] = useState<"filtro" | "ordem" | null>(null)
  const [open, setOpen] = useState<number | null>(null)
  const [overflow, setOverflow] = useState(0)
  const [when, setWhen] = useState("")
  const [scrolled, setScrolled] = useState(false)
  // sem escolha do usuário: horizontal no celular, vertical no desktop
  const view = chosenView ?? (mobile ? "horizontal" : "vertical")

  const all = useMemo(
    () =>
      (folders ?? [])
        .flatMap((f) => f.images.map((image) => ({ ...image, folder: f.name })))
        .map((image, i) => ({ ...image, title: image.alt || `Foto ${i + 1}` })),
    [folders],
  )
  const photos = useMemo(
    () =>
      all
        .filter((p) => !folder || p.folder === folder)
        .sort((a, b) => (newest ? b.createdAt.localeCompare(a.createdAt) : a.createdAt.localeCompare(b.createdAt))),
    [all, folder, newest],
  )
  const banner = all.find((p) => p.id === fetched.bannerId)
  const { ready, ratio } = useImageRatios(useMemo(() => all.map((p) => p.url), [all]))

  const root = useRef<HTMLElement>(null)
  const pin = useRef<HTMLDivElement>(null)
  const track = useRef<HTMLDivElement>(null)
  const pinned = view === "vertical" && ready && photos.length > 0

  // vertical: 1px de rolagem da página = 1px de deslocamento lateral
  useEffect(() => {
    const node = track.current
    if (!pinned || !node) return
    const measure = () => setOverflow(Math.max(0, node.scrollWidth - window.innerWidth))
    const observer = new ResizeObserver(measure)
    observer.observe(node)
    window.addEventListener("resize", measure)
    return () => {
      observer.disconnect()
      window.removeEventListener("resize", measure)
    }
  }, [pinned, photos])

  useEffect(() => {
    const onScroll = () => {
      setScrolled(window.scrollY > 500)
      const box = pin.current
      const node = track.current
      const stage = node?.parentElement
      if (!box || !node || !stage) return
      const top = parseFloat(getComputedStyle(stage).top) || 0
      const max = Math.max(0, node.scrollWidth - window.innerWidth)
      node.style.transform = `translateX(${-Math.min(max, Math.max(0, top - box.getBoundingClientRect().top))}px)`
    }
    onScroll()
    window.addEventListener("scroll", onScroll, { passive: true })
    return () => window.removeEventListener("scroll", onScroll)
  }, [pinned, overflow, photos])

  // entrada das fotos e intervalo de datas do que está na tela
  useEffect(() => {
    const seen = new Set<HTMLElement>()
    const observer = new IntersectionObserver((entries) => {
      for (const entry of entries) {
        const tile = entry.target as HTMLElement
        if (entry.isIntersecting) {
          tile.dataset.in = ""
          seen.add(tile)
        } else seen.delete(tile)
      }
      const dates = [...seen].map((t) => t.dataset.date!).sort()
      if (!dates.length) return
      const first = month(dates[0])
      const last = month(dates[dates.length - 1])
      setWhen(first === last ? first : `${first} - ${last}`)
    })
    root.current?.querySelectorAll(".gq-tile").forEach((tile) => observer.observe(tile))
    return () => observer.disconnect()
  }, [view, photos, ready, width])

  useEffect(() => {
    if (!menu) return
    const close = (e: MouseEvent) => {
      if (!(e.target as Element).closest("[data-menu]")) setMenu(null)
    }
    window.addEventListener("click", close)
    return () => window.removeEventListener("click", close)
  }, [menu])

  const tile = (photo: LightboxPhoto, style: CSSProperties) => (
    <button
      key={photo.id}
      type="button"
      className="gq-tile"
      style={style}
      data-date={photo.createdAt}
      aria-label={`Abrir ${photo.title}`}
      onClick={() => setOpen(photos.findIndex((p) => p.id === photo.id))}
    >
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={optimizedImage(photo.url, 900)} alt={photo.title} loading="lazy" decoding="async" draggable={false} />
      <span className="gq-cap">
        <b className="block truncate font-display text-[15px] font-semibold">{photo.title}</b>
        <small className="text-xs opacity-80">
          {photo.folder} • {day(photo.createdAt)}
        </small>
      </span>
    </button>
  )

  const rows = (count: number) => (
    <>
      {distribute(photos, count, (p) => ratio(p.url)).map((row, i) => (
        <div key={i} className="gq-row">
          {row.map((p) => tile(p, { "--ratio": ratio(p.url) } as CSSProperties))}
        </div>
      ))}
    </>
  )

  const stageVars = (stage: string, count: number, padding: number) =>
    ({ "--stage": stage, "--rowh": `calc((var(--stage) - ${padding + (count - 1) * 4}px) / ${count})` }) as CSSProperties

  const groups = () => {
    const map = new Map<string, typeof photos>()
    for (const photo of photos) {
      const key = view === "pastas" ? photo.folder : month(photo.createdAt)
      map.set(key, [...(map.get(key) ?? []), photo])
    }
    return [...map]
  }

  const message = error
    ? "Não foi possível carregar a galeria. Tente novamente."
    : folders && all.length === 0
      ? "Nenhuma foto publicada ainda."
      : !folders || !ready
        ? "Carregando fotos..."
        : null

  const dates = photos.map((p) => p.createdAt).sort()
  const horizontalRows = mobile ? 3 : 2
  const action = "grid size-9 place-items-center rounded-full transition-colors hover:bg-[#E0A800]/20 hover:text-[#E0A800]"

  return (
    <section
      id="galeria"
      ref={root}
      className="gq relative w-full overflow-clip bg-[#09090B] pt-[var(--nav)] font-sans text-[#fdf6e3]"
      style={{ "--nav": `${nav}px` } as CSSProperties}
    >
      <style>{CSS}</style>

      <div className="sticky top-[var(--nav)] z-30 flex h-[var(--bar)] items-center justify-center border-b border-white/10 bg-[#09090B]/90 px-2 backdrop-blur-md md:justify-end md:px-4">
        <div role="group" aria-label="Forma de visualização" className="grid w-full grid-cols-4 gap-1 rounded-full border border-white/10 bg-white/5 p-1 md:w-fit">
          {VIEWS.map(({ id, label }) => (
            <button
              key={id}
              type="button"
              aria-pressed={view === id}
              onClick={() => {
                setView(id)
                window.scrollTo({ top: 0, behavior: "instant" })
              }}
              className={`min-h-9 rounded-full px-1 text-xs md:px-4 md:text-[13px] ${view === id ? "bg-[#E0A800] font-semibold text-[#14100a]" : "text-stone-400 hover:text-[#E0A800]"}`}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      <header className={`relative flex flex-col items-center justify-center gap-2 px-4 pb-5 pt-6 text-center ${banner ? "min-h-[300px]" : ""}`}>
        <div aria-hidden="true" className="absolute inset-0 overflow-hidden">
          {banner ? (
            <>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={optimizedImage(banner.url, 2000)} alt="" className="h-full w-full object-cover" />
              <div className="absolute inset-0 bg-gradient-to-t from-[#09090B] via-[#09090B]/55 to-[#09090B]/30" />
            </>
          ) : (
            <div className="absolute -inset-[40%] bg-[radial-gradient(closest-side,rgba(224,168,0,.22),transparent)]" />
          )}
        </div>
        <div className="relative grid size-16 place-items-center rounded-full bg-[#E0A800] font-display text-[22px] font-extrabold text-[#14100a]">7Q</div>
        <h1 className="relative font-display text-[26px] font-bold leading-tight">Galeria Sete Quedas</h1>
        {photos.length > 0 && (
          <p className="relative text-xs text-stone-300">
            {day(dates[0])} - {day(dates[dates.length - 1])} · {photos.length} fotos{folder ? ` · ${folder}` : ""}
          </p>
        )}
        <p className="relative font-display text-[15px] italic text-[#E0A800]">Cada roda, uma história.</p>
        <div data-menu className="relative flex gap-0.5 rounded-full bg-white/10 p-1">
          <button type="button" className={`${action} ${folder ? "text-[#E0A800]" : ""}`} aria-label="Filtrar por pasta" aria-expanded={menu === "filtro"} onClick={() => setMenu(menu === "filtro" ? null : "filtro")}>
            <ListFilter className="size-[18px]" />
          </button>
          <button type="button" className={`${action} ${newest ? "" : "text-[#E0A800]"}`} aria-label="Ordenar" aria-expanded={menu === "ordem"} onClick={() => setMenu(menu === "ordem" ? null : "ordem")}>
            <ArrowDownWideNarrow className="size-[18px]" />
          </button>
          {menu && (
            <div className="absolute left-1/2 top-full z-20 mt-2 max-h-72 w-56 -translate-x-1/2 overflow-auto rounded-2xl border border-white/10 bg-[#141416]/95 p-1.5 text-left text-[13px] shadow-2xl backdrop-blur-xl">
              {(menu === "filtro"
                ? [
                    { label: "Todas as pastas", extra: all.length, on: !folder, pick: () => setFolder(null) },
                    ...(folders ?? [])
                      .filter((f) => f.images.length)
                      .map((f) => ({ label: f.name, extra: f.images.length, on: folder === f.name, pick: () => setFolder(f.name) })),
                  ]
                : [
                    { label: "Mais novas primeiro", extra: "", on: newest, pick: () => setNewest(true) },
                    { label: "Mais antigas primeiro", extra: "", on: !newest, pick: () => setNewest(false) },
                  ]
              ).map((option) => (
                <button
                  key={option.label}
                  type="button"
                  className={`flex w-full justify-between gap-3 rounded-lg px-3 py-2 hover:bg-white/10 ${option.on ? "text-[#E0A800]" : ""}`}
                  onClick={() => {
                    option.pick()
                    setMenu(null)
                  }}
                >
                  <span className="truncate">{option.label}</span>
                  <span>{option.extra}</span>
                </button>
              ))}
            </div>
          )}
        </div>
      </header>

      {message ? (
        <p role={error ? "alert" : "status"} className="min-h-[40vh] px-4 py-16 text-center text-stone-500">
          {message}
        </p>
      ) : view === "vertical" ? (
        <div key="vertical" ref={pin} style={{ height: `calc(var(--stage) + ${overflow}px)`, ...stageVars("calc(100svh - var(--top) - var(--rope))", 3, 8) }}>
          <div className="gq-stage">
            <div ref={track} className="gq-rows will-change-transform">
              {rows(3)}
            </div>
          </div>
        </div>
      ) : view === "horizontal" ? (
        <div key="horizontal" className="pb-[var(--rope)]">
          <div
            className="gq-strip"
            style={stageVars(`max(360px, calc(100svh - var(--top) - ${banner ? 300 : 254}px - var(--rope)))`, horizontalRows, 8)}
          >
            <div className="gq-rows">{rows(horizontalRows)}</div>
          </div>
        </div>
      ) : (
        <div key="mosaico" className="pb-[var(--rope)]">
          {groups().map(([name, items]) => (
            <section key={`${view}-${name}`}>
              <h2 className="px-3 pb-2.5 pt-6 font-display text-[22px] font-semibold first-letter:uppercase">
                {name}
                <small className="ml-2 font-sans text-xs font-normal text-stone-400">{items.length} fotos</small>
              </h2>
              <div className="flex items-start gap-1 px-1">
                {distribute(items, masonryColumns(width), (p) => 1 / ratio(p.url)).map((column, i) => (
                  <div key={i} className="flex min-w-0 flex-1 flex-col gap-1">
                    {column.map((p) => tile(p, { aspectRatio: ratio(p.url), width: "100%" }))}
                  </div>
                ))}
              </div>
            </section>
          ))}
        </div>
      )}

      <div
        aria-hidden="true"
        className={`pointer-events-none fixed inset-x-0 top-[var(--top)] z-20 border-b border-white/10 bg-black/45 px-4 py-1.5 text-center font-display text-[15px] font-extrabold backdrop-blur-2xl transition-all duration-300 first-letter:uppercase md:inset-x-auto md:left-4 md:mt-4 md:rounded-xl md:border md:pb-3 md:pt-2 md:text-[22px] ${scrolled && when ? "translate-x-0 opacity-100" : "-translate-x-5 opacity-0"}`}
      >
        {when}
      </div>
      <button
        type="button"
        aria-label="Voltar ao topo"
        onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
        className={`fixed bottom-16 right-5 z-30 grid size-11 place-items-center rounded-full border border-white/15 bg-[#141416]/85 transition-all ${scrolled ? "opacity-100" : "pointer-events-none scale-75 opacity-0"}`}
      >
        <ArrowUp className="size-[18px]" />
      </button>

      {open !== null && photos[open] && <GalleryLightbox photos={photos} index={open} onIndex={setOpen} onClose={() => setOpen(null)} />}
    </section>
  )
}
