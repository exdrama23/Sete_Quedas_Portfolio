"use client"

// Tela de carregamento adaptada do "Amour Sunrise Preloader" (21st.dev/@kedhareswer):
// o emblema nasce como o sol; o arco escreve FILIAL até 50% do carregamento e SETE QUEDAS até 100%.

import * as React from "react"
import { usePathname } from "next/navigation"

import { CapoeiraFigures } from "@/components/ui/capoeira-figures"
import SeteQuedasLogo from "@/components/ui/sete-quedas-logo"
import { SOUNDTRACK } from "@/lib/soundtrack"

// Sinal para a abertura em vídeo: só toca depois que o carregamento termina.
let loaderDone = false
const listeners = new Set<() => void>()
export const subscribeLoaderDone = (cb: () => void) => {
  listeners.add(cb)
  return () => listeners.delete(cb)
}
export const getLoaderDone = () => loaderDone
const markLoaderDone = () => {
  loaderDone = true
  listeners.forEach((cb) => cb())
}

// Cada palavra ocupa metade do carregamento; spread é a abertura máxima do arco (rad, para cada lado).
const WORDS = [
  { text: "FILIAL", height: 0.6, spread: 1.25 },
  { text: "SETE QUEDAS", height: 0.36, spread: 1.57 },
]
const MIN_LOAD_MS = 2600
const CAPTION = "carregando..."
const COLORS = { paper: "#f4e7df", ink: "#a9141c", sun: "#d71920" }
const SERIF_STACK = '"Fraunces", "Playfair Display", "Iowan Old Style", Georgia, "Times New Roman", serif'

// #region geometry
// Alfabeto de traço único: [largura, traços], numa caixa de 100 de altura.
const AMR_GLYPHS: { [ch: string]: [number, string[]] } = {
  " ": [44, []],
  A: [86, ["M14 88 C20 62 30 30 43 12 C56 30 66 62 72 88", "M27 62 C38 60 50 60 60 62"]],
  B: [74, ["M17 88 V12", "M17 12 H35 C51 12 57 21 57 31 C57 42 48 48 33 48 H17", "M17 48 H39 C55 48 62 58 62 68 C62 81 52 88 37 88 H17"]],
  C: [78, ["M65 23 C58 15 50 12 42 12 C24 12 13 29 13 50 C13 72 25 88 43 88 C53 88 61 84 67 76"]],
  D: [82, ["M17 88 V12", "M17 12 H33 C57 12 70 29 70 50 C70 72 56 88 33 88 H17"]],
  E: [66, ["M55 12 H17 V88 H56", "M17 49 H47"]],
  F: [62, ["M53 12 H17 V88", "M17 49 H45"]],
  G: [84, ["M67 24 C59 15 51 12 42 12 C24 12 13 29 13 50 C13 72 25 88 44 88 C61 88 71 77 71 60 V53 H47"]],
  H: [80, ["M15 12 V88", "M65 12 V88", "M15 50 H65"]],
  I: [36, ["M18 12 V88"]],
  J: [62, ["M49 12 V63 C49 79 41 88 30 88 C21 88 14 83 12 73"]],
  K: [76, ["M17 12 V88", "M61 12 L19 55", "M31 44 L63 88"]],
  L: [62, ["M17 12 V88 H53"]],
  M: [100, ["M14 88 C15 62 17 34 21 13 L50 57 L79 13 C83 34 85 62 86 88"]],
  N: [82, ["M15 88 V13 L67 87 V12"]],
  O: [88, ["M44 12 C64 12 76 29 76 50 C76 72 63 88 44 88 C25 88 12 72 12 50 C12 29 25 12 44 12 Z"]],
  P: [72, ["M17 88 V12 H35 C52 12 60 22 60 34 C60 47 51 56 35 56 H17"]],
  Q: [88, ["M44 12 C64 12 76 29 76 50 C76 72 63 88 44 88 C25 88 12 72 12 50 C12 29 25 12 44 12 Z", "M53 65 L77 89"]],
  R: [76, ["M17 88 V12 H35 C52 12 60 22 60 33 C60 46 51 54 35 54 H19", "M37 54 C46 64 56 76 63 88"]],
  S: [70, ["M58 22 C52 15 45 12 36 12 C23 12 14 20 14 30 C14 42 24 46 36 50 C50 54 58 59 58 70 C58 82 48 88 36 88 C26 88 17 84 12 76"]],
  T: [76, ["M12 14 C28 13 46 13 64 14", "M38 14 V88"]],
  U: [80, ["M14 12 V57 C14 77 25 88 40 88 C56 88 66 77 66 57 V12"]],
  V: [80, ["M12 12 C22 40 32 66 40 88 C48 66 58 40 68 12"]],
  W: [110, ["M12 12 L30 88 L55 31 L80 88 L98 12"]],
  X: [76, ["M14 12 L62 88", "M62 12 L14 88"]],
  Y: [76, ["M12 12 L38 50 L64 12", "M38 50 V88"]],
  Z: [72, ["M14 13 H58 L14 87 H59"]],
  "0": [70, ["M35 12 C50 12 58 28 58 50 C58 72 50 88 35 88 C20 88 12 72 12 50 C12 28 20 12 35 12 Z"]],
  "1": [50, ["M14 27 L31 12 V88"]],
  "2": [68, ["M14 28 C16 18 24 12 34 12 C46 12 56 20 56 32 C56 46 44 56 14 88 H58"]],
  "3": [66, ["M14 20 C20 14 27 12 34 12 C46 12 54 20 54 30 C54 42 44 48 30 48 C46 48 56 56 56 68 C56 80 46 88 32 88 C24 88 16 84 12 78"]],
  "4": [70, ["M45 88 V12 L12 64 H60"]],
  "5": [66, ["M54 12 H21 L17 46 C22 42 28 40 34 40 C48 40 56 50 56 64 C56 78 46 88 32 88 C24 88 16 84 12 78"]],
  "6": [68, ["M52 16 C46 13 41 12 36 12 C20 12 12 30 12 54 C12 76 22 88 36 88 C48 88 56 80 56 66 C56 52 48 44 36 44 C24 44 14 52 12 60"]],
  "7": [66, ["M12 12 H56 L26 88"]],
  "8": [66, ["M33 48 C20 48 14 40 14 30 C14 20 22 12 33 12 C44 12 52 20 52 30 C52 40 46 48 33 48 C18 48 12 58 12 68 C12 80 22 88 33 88 C44 88 54 80 54 68 C54 58 48 48 33 48 Z"]],
  "9": [68, ["M56 40 C54 50 46 56 34 56 C20 56 12 46 12 34 C12 20 22 12 34 12 C48 12 56 24 56 44 C56 70 46 88 30 88 C24 88 18 86 14 82"]],
  "%": [74, ["M60 14 L14 86", "M18 18 V21", "M56 79 V82"]],
  "!": [36, ["M18 12 V60", "M18 86 V88"]],
  "?": [64, ["M14 26 C16 16 24 12 33 12 C45 12 51 20 51 29 C51 41 33 45 33 61", "M33 86 V88"]],
  ".": [36, ["M18 86 V88"]],
  ",": [36, ["M19 84 L14 96"]],
  "'": [32, ["M16 12 V30"]],
  "-": [60, ["M14 52 H46"]],
  "♥": [92, ["M46 86 C30 72 12 58 12 36 C12 20 22 12 33 12 C41 12 45 18 46 27 C47 18 51 12 59 12 C70 12 80 20 80 36 C80 58 62 72 46 86 Z"]],
}

// Accents are dropped (É → E), lower case is lifted, anything unknown is a space.
function amrGlyph(ch: string) {
  const key = ch.normalize("NFD").replace(/[̀-ͯ]/g, "").toUpperCase()
  return AMR_GLYPHS[key] ?? AMR_GLYPHS[ch] ?? AMR_GLYPHS[" "]
}

const clamp01 = (x: number) => (x <= 0 ? 0 : x >= 1 ? 1 : x)

// How far slice i of n is inked at progress p: each owns an equal share.
function amrLit(p: number, i: number, n: number) {
  return clamp01(clamp01(p) * n - i)
}

// The count read out inside the sun.
function amrCounter(v: number) {
  return String(Math.round(Math.min(100, Math.max(0, v)))) + "%"
}

// Deterministic noise in [0, 1).
function amrHash(x: number) {
  const s = Math.sin(x * 12.9898 + 78.233) * 43758.5453
  return s - Math.floor(s)
}

// Maps an absolute M/L/H/V/C/Z path through the affine [a, b, c, d, e, f]
// (x' = a x + c y + e, y' = b x + d y + f). With jitter, every point is
// nudged by up to that many output units, keyed on the point itself so a
// closed shape's start and end move together and stay closed.
function amrPath(d: string, m: number[], jitter: number, seed: number) {
  const tokens = d.match(/[MLHVCZ]|-?\d*\.?\d+/g) || []
  let out = ""
  let cmd = ""
  let x = 0
  let y = 0
  const put = (px: number, py: number) => {
    x = px
    y = py
    let ox = m[0] * px + m[2] * py + m[4]
    let oy = m[1] * px + m[3] * py + m[5]
    if (jitter) {
      const k = px * 7.13 + py * 3.71 + seed * 17.9
      ox += (amrHash(k) - 0.5) * 2 * jitter
      oy += (amrHash(k + 41.3) - 0.5) * 2 * jitter
    }
    return ox.toFixed(1) + " " + oy.toFixed(1)
  }
  let i = 0
  while (i < tokens.length) {
    const t = tokens[i]
    if (/[MLHVCZ]/.test(t)) {
      cmd = t
      i++
      if (t === "Z") out += "Z"
      continue
    }
    const num = (k: number) => parseFloat(tokens[i + k])
    if (cmd === "M" || cmd === "L") {
      out += (out ? " " : "") + (cmd === "M" ? "M" : "L") + put(num(0), num(1))
      if (cmd === "M") cmd = "L"
      i += 2
    } else if (cmd === "H") {
      out += " L" + put(num(0), y)
      i += 1
    } else if (cmd === "V") {
      out += " L" + put(x, num(0))
      i += 1
    } else if (cmd === "C") {
      const a = put(num(0), num(1))
      const b = put(num(2), num(3))
      out += " C" + a + " " + b + " " + put(num(4), num(5))
      i += 6
    } else {
      i++
    }
  }
  return out
}

// Sets a line of glyphs upright, centred on (cx, cy), cap height `size`.
// Returns one path for the whole line, plus its width.
function amrLine(text: string, cx: number, cy: number, size: number) {
  const s = size / 76
  const glyphs = Array.from(text).map(amrGlyph)
  const width = glyphs.reduce((sum, g) => sum + g[0], 0) * s
  let x = cx - width / 2
  let d = ""
  for (const g of glyphs) {
    for (const stroke of g[1]) d += (d ? " " : "") + amrPath(stroke, [s, 0, 0, s, x, cy - 50 * s], 0, 0)
    x += g[0] * s
  }
  return { d, width }
}

// Emblema no centro, palavras em arco concêntrico, figuras nas duas pontas.
function posterLayout(W: number, H: number) {
  const margin = Math.max(10, W * 0.03)
  const head = margin
  const R = Math.max(40, Math.min(250, (W / 2 - margin) / 1.6, (H - head - margin) / 2.68))
  const foot = R * 1.08
  const outer = foot + R * Math.max(...WORDS.map((w) => w.height))

  const side = W / 2 - R - margin
  const beside = side >= 120
  const below = H - head - margin - outer - R - 8
  // até 0.82R para não encostar nas pontas do arco
  const figure = beside ? Math.min(side - 8, R * 0.82, 240) : Math.max(0, Math.min(W * 0.34, 180, below))
  const total = outer + R + (beside ? 0 : 8 + figure)
  const cx = W / 2
  const cy = head + Math.max(0, (H - head - margin - total) / 2) + outer
  const edge = W / 2 - figure / 2 - margin / 2
  const offset = beside ? Math.min(edge, R + figure / 2 + 8) : edge
  const figureY = beside ? cy + R - figure : cy + R + 8

  const words = WORDS.map(({ text, height, spread }) => {
    const glyphs = Array.from(text).map(amrGlyph)
    const L = R * height
    const mid = foot + L / 2
    const stroke = L * 0.2
    const gap = 16
    const units = glyphs.reduce((sum, g) => sum + g[0], 0) + gap * (glyphs.length - 1)
    const sy = (L - stroke) / 76
    const sx = Math.min((mid * 2 * spread) / units, sy * 1.15)

    let cursor = (-units * sx) / 2
    const letters = glyphs.map(([width, strokes]) => {
      const t = (cursor + (width * sx) / 2) / mid
      cursor += (width + gap) * sx
      const cos = Math.cos(t)
      const sin = Math.sin(t)
      const bx = cx + sin * foot
      const by = cy - cos * foot
      const u0 = (-width / 2) * sx
      const v0 = -88 * sy - stroke / 2
      const m = [sx * cos, sx * sin, -sy * sin, sy * cos, bx + u0 * cos - v0 * sin, by + u0 * sin + v0 * cos]
      return { bx, by, t, mx: bx + (sin * L) / 2, my: by - (cos * L) / 2, m, stroke, strokes }
    })
    return { text, stroke, letters }
  })
  const cover = (Math.hypot(cx, Math.max(cy, H - cy)) / R) * 1.04
  return { cx, cy, R, words, figure, offset, figureY, cover }
}
// #endregion

// ---- styles -------------------------------------------------------------------

const AMR_CSS = `
.amr-root {
  position: fixed;
  inset: 0;
  z-index: 260;
  overflow: hidden;
  color: var(--amr-ink);
  -webkit-tap-highlight-color: transparent;
}
.amr-gate {
  position: absolute;
  inset: 0;
  background: var(--amr-paper);
  user-select: none;
  -webkit-user-select: none;
  transition: opacity 0.4s ease 1.05s;
}
.amr-root[data-phase="lift"] { pointer-events: none; }
.amr-root[data-phase="lift"] .amr-gate { opacity: 0; }

.amr-stage, .amr-grain {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  max-width: none;
  display: block;
  overflow: visible;
}
.amr-grain {
  pointer-events: none;
  mix-blend-mode: multiply;
  opacity: 0.32;
}

/* ---- the sun ---- */
.amr-rise { transform: translateY(calc((1 - var(--amr-rise)) * var(--amr-r) * 0.6)); }
.amr-sun-scale { transition: transform 0.95s cubic-bezier(0.55, 0, 0.2, 1) 0.05s; }
.amr-root[data-phase="bloom"] .amr-sun-scale { animation: amr-swell 1.1s cubic-bezier(0.3, 1.6, 0.4, 1) 0.1s; }
.amr-root[data-phase="lift"] .amr-sun-scale { transform: scale(var(--amr-cover)); }
.amr-logo, .amr-figure { transition: opacity 0.4s ease; }
.amr-root[data-phase="lift"] .amr-logo,
.amr-root[data-phase="lift"] .amr-figure { opacity: 0; }
.amr-ring { fill: none; stroke: var(--amr-ink); opacity: 0; }
.amr-root[data-phase="bloom"] .amr-ring { animation: amr-ring 1.8s cubic-bezier(0.15, 0.6, 0.3, 1) both; }
.amr-ring-2 { animation-delay: 0.22s !important; }
.amr-ring-3 { animation-delay: 0.44s !important; }

.amr-caption { fill: var(--amr-ink); font-family: var(--amr-serif); font-style: italic; }

/* ---- the letters and figures ---- */
.amr-word path { fill: none; stroke: var(--amr-ink); stroke-linecap: round; stroke-linejoin: round; }
.amr-letter { cursor: pointer; }
.amr-word { transition: opacity 0.25s ease; }
.amr-word[data-on="false"] { opacity: 0; pointer-events: none; }
.amr-fly { transition: transform 0.8s cubic-bezier(0.4, 0, 0.7, 0.4), opacity 0.5s ease 0.2s; }
.amr-root[data-phase="lift"] .amr-fly { transform: translate(var(--fx), var(--fy)) rotate(var(--fr)); opacity: 0; }
.amr-word .amr-hit { fill: none; stroke: transparent; }

.amr-hint {
  position: absolute;
  left: 0;
  right: 0;
  bottom: max(10px, env(safe-area-inset-bottom));
  margin: 0;
  padding: 0 16px;
  text-align: center;
  font: italic 13px var(--amr-serif);
  pointer-events: none;
}

.amr-sr {
  position: absolute;
  width: 1px;
  height: 1px;
  overflow: hidden;
  clip-path: inset(50%);
  white-space: nowrap;
}

@keyframes amr-swell {
  0% { transform: scale(1); }
  35% { transform: scale(1.045); }
  100% { transform: scale(1); }
}
@keyframes amr-ring {
  0% { opacity: 0; transform: scale(1); }
  12% { opacity: 0.5; }
  100% { opacity: 0; transform: scale(1.5); }
}

@media (prefers-reduced-motion: reduce) {
  .amr-rise { transform: none; }
  .amr-root[data-phase="bloom"] .amr-sun-scale, .amr-root[data-phase="bloom"] .amr-ring { animation: none; }
  .amr-root[data-phase="lift"] .amr-sun-scale, .amr-root[data-phase="lift"] .amr-fly { transform: none; }
  .amr-sun-scale, .amr-fly { transition: opacity 0.4s ease; }
  .amr-gate { transition: opacity 0.5s ease 0.2s; }
}
`

// ---- carregamento real ----------------------------------------------------------

const STALL_MS = 3000
const LIMIT_MS = 15000

// 0–100: conteúdo da home no DOM, evento load e o vídeo de abertura pronto para tocar.
function usePageProgress() {
  const [progress, setProgress] = React.useState(0)

  React.useEffect(() => {
    const start = performance.now()
    let best = 0
    let advancedAt = start
    const timer = window.setInterval(() => {
      const now = performance.now()
      const video = document.querySelector<HTMLVideoElement>("video[data-intro]")
      let real = 0
      if (video) {
        const { buffered, duration, readyState, error } = video
        const ratio =
          error || readyState >= 3 ? 1 : buffered.length && duration > 0 ? buffered.end(buffered.length - 1) / duration : 0
        real = 40 + ratio * 30
      }
      if (document.readyState === "complete") real += 30
      if (real > best) {
        best = real
        advancedAt = now
      }
      // se o navegador parar de reportar (ex.: iOS não pré-carrega vídeo), completa sozinho
      const simulated = best + Math.max(0, now - advancedAt - STALL_MS) / 30
      const next = now - start > LIMIT_MS ? 100 : Math.min(100, simulated)
      setProgress(next)
      if (next >= 100) window.clearInterval(timer)
    }, 150)
    return () => window.clearInterval(timer)
  }, [])

  return progress
}

// ---- component ----------------------------------------------------------------

type Phase = "load" | "bloom" | "hold" | "lift" | "done"

const BLOOM_MS = 1100
const HOLD_MS = 300
const LIFT_MS = 1500
const INTRO_MS = 900
const BOIL_MS = 125

const deg = (r: number) => (r * 180) / Math.PI
const reducedMotion = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches

// Só no carregamento inicial da home; o layout não remonta ao navegar entre rotas.
export default function SeteQuedasPreloader() {
  const pathname = usePathname()
  const [onHome] = React.useState(() => pathname === "/")

  React.useEffect(() => {
    if (!onHome) markLoaderDone()
  }, [onHome])

  return onHome ? <Poster /> : null
}

function Poster() {
  const progress = usePageProgress()
  const [phase, setPhase] = React.useState<Phase>("load")
  const [pct, setPct] = React.useState(0)
  const [size, setSize] = React.useState<{ w: number; h: number } | null>(null)

  const uid = React.useId().replace(/[^a-zA-Z0-9_-]/g, "")
  const rootRef = React.useRef<HTMLDivElement>(null)
  const letterRefs = React.useRef<(SVGGElement | null)[]>([])
  const strokeRefs = React.useRef<(SVGPathElement | null)[][]>([])
  const pointerRef = React.useRef<{ x: number; y: number; vx: number; t: number } | null>(null)
  const springRef = React.useRef<{ a: number; va: number; s: number; vs: number }[]>([])
  const shownRef = React.useRef(0)
  const progressRef = React.useRef(progress)

  // ---- the poster, laid out for this box -----------------------------------------
  const layout = React.useMemo(() => {
    const W = size?.w ?? 1280
    const H = size?.h ?? 800
    const lay = posterLayout(W, H)
    const throwBy = Math.max(W, H) * 0.75
    // lista única das letras das duas palavras; `at`/`of` dizem a vez de cada uma na escrita
    const letters = lay.words.flatMap((word, w) =>
      word.letters.map((l, at) => {
        const dx = l.mx - lay.cx
        const dy = l.my - lay.cy
        const len = Math.hypot(dx, dy) || 1
        return { ...l, word: w, at, of: word.letters.length, fx: (dx / len) * throwBy, fy: (dy / len) * throwBy, fr: deg(l.t) * 0.6 }
      }),
    )
    return { ...lay, letters }
  }, [size])
  const layoutRef = React.useRef(layout)

  React.useEffect(() => {
    progressRef.current = progress
  }, [progress])

  // trava a rolagem enquanto a abertura cobre o site
  React.useEffect(() => {
    const html = document.documentElement
    html.style.overflow = "hidden"
    window.scrollTo(0, 0)
    return () => {
      html.style.overflow = ""
    }
  }, [])

  // ---- size off the box ------------------------------------------------------------
  React.useEffect(() => {
    const root = rootRef.current
    if (!root) return
    const ro = new ResizeObserver(() => {
      const r = root.getBoundingClientRect()
      if (r.width > 0 && r.height > 0) setSize({ w: Math.round(r.width), h: Math.round(r.height) })
    })
    ro.observe(root)
    return () => ro.disconnect()
  }, [])

  // ---- ink: how much of each stroke is written at progress p ------------------------
  const paint = React.useCallback((p: number) => {
    shownRef.current = p
    const still = reducedMotion()
    const lay = layoutRef.current
    lay.letters.forEach((l, i) => {
      const v = amrLit(p * WORDS.length - l.word, l.at, l.of)
      const paths = strokeRefs.current[i] || []
      const k = Math.max(1, l.strokes.length)
      paths.forEach((el, j) => {
        if (!el) return
        if (still) {
          el.style.strokeDashoffset = "0"
          el.style.opacity = v > 0 ? (0.25 + v * 0.75).toFixed(3) : "0"
          return
        }
        const s = clamp01(v * k - j)
        el.style.strokeDashoffset = (1 - s).toFixed(4)
        el.style.opacity = s > 0.002 ? "1" : "0"
      })
    })
  }, [])
  // a new box re-inks what was already written
  React.useEffect(() => {
    layoutRef.current = layout
    paint(shownRef.current)
  }, [layout, paint])

  // ---- load: drive the pen and the sun from progress ----------------------------------
  React.useEffect(() => {
    if (phase !== "load") return
    let raf = 0
    let shown = 0
    let last = performance.now()
    const start = last
    let lastPct = -1

    const tick = (now: number) => {
      const dt = Math.min(64, now - last)
      last = now
      const target = clamp01(progressRef.current / 100)
      // glide toward the target so stepped real progress still writes smoothly
      // o teto de velocidade garante que as duas palavras sejam vistas mesmo com tudo em cache
      shown += Math.min((target - shown) * Math.min(1, 0.1 * (dt / 16.7)), dt / MIN_LOAD_MS)
      if (target - shown < 0.002) shown = target
      paint(shown)
      const enter = clamp01((now - start) / INTRO_MS)
      const rise = (1 - Math.pow(1 - enter, 3)) * (0.5 + 0.5 * (1 - Math.pow(1 - shown, 2)))
      rootRef.current?.style.setProperty("--amr-rise", rise.toFixed(4))
      const next = Math.round(shown * 100)
      if (next !== lastPct) {
        lastPct = next
        setPct(next)
      }
      if (shown >= 1 && enter >= 1) {
        setPhase("bloom")
        return
      }
      raf = requestAnimationFrame(tick)
    }
    raf = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(raf)
  }, [phase, paint])

  // ---- holds between phases -----------------------------------------------------------
  React.useEffect(() => {
    if (phase === "load") return
    if (phase === "done") {
      window.scrollTo(0, 0)
      document.documentElement.style.overflow = ""
      markLoaderDone()
      return
    }
    const next: Phase = phase === "bloom" ? "hold" : phase === "hold" ? "lift" : "done"
    const ms = phase === "bloom" ? BLOOM_MS : phase === "hold" ? HOLD_MS : LIFT_MS
    const t = setTimeout(() => setPhase(next), ms)
    return () => clearTimeout(t)
  }, [phase])

  // ---- springs: every letter sways on its own, boings when poked ----------------------
  const kick = React.useCallback((i: number, strength: number) => {
    const s = springRef.current[i]
    if (!s) return
    s.vs += 7 * strength
    s.va += (amrHash(i * 3.1 + performance.now()) - 0.5) * 160 * strength
  }, [])

  // at 100% the word boings in a wave, left to right
  React.useEffect(() => {
    if (phase !== "bloom") return
    const timers = layoutRef.current.letters.map((_, i) => setTimeout(() => kick(i, 1), 80 + i * 85))
    return () => timers.forEach(clearTimeout)
  }, [phase, kick])

  // ---- the life loop: springs and line boil -------------------------------------------
  React.useEffect(() => {
    if (reducedMotion()) return
    let raf = 0
    let last = performance.now()
    let wind = 0
    let boilAt = 0
    let frame = 0
    const tick = (now: number) => {
      const dt = Math.min(0.033, (now - last) / 1000)
      last = now
      const lay = layoutRef.current
      const ptr = pointerRef.current
      // wind from how fast the pointer is moving, dying away
      const vx = ptr && now - ptr.t < 120 ? ptr.vx : 0
      wind += (Math.max(-1, Math.min(1, vx / 2400)) - wind) * 0.12
      const sig = lay.R
      while (springRef.current.length < lay.letters.length) springRef.current.push({ a: 0, va: 0, s: 0, vs: 0 })
      lay.letters.forEach((l, i) => {
        const s = springRef.current[i]
        let target = Math.sin(now / 900 + i * 0.8) * 1.4
        if (ptr) {
          const dx = ptr.x - l.mx
          const dy = ptr.y - l.my
          target = -(dx / sig) * Math.exp(-(dx * dx + dy * dy) / (2 * sig * sig)) * 16
        }
        target += wind * 9
        s.va += (-(s.a - target) * 70 - s.va * 7.5) * dt
        s.a += s.va * dt
        s.vs += (-s.s * 210 - s.vs * 8) * dt
        s.s = Math.max(-0.35, Math.min(0.35, s.s + s.vs * dt))
        const el = letterRefs.current[i]
        if (!el) return
        const rot = deg(l.t)
        el.setAttribute(
          "transform",
          "translate(" + l.bx.toFixed(1) + " " + l.by.toFixed(1) + ") rotate(" + (rot + s.a).toFixed(2) + ") scale(" +
            (1 + s.s * 0.5).toFixed(4) + " " + (1 - s.s).toFixed(4) + ") rotate(" + (-rot).toFixed(2) + ") translate(" +
            (-l.bx).toFixed(1) + " " + (-l.by).toFixed(1) + ")",
        )
      })

      // boil: three hand-inked frames, cycled like a cel loop
      if (now - boilAt > BOIL_MS) {
        boilAt = now
        frame = (frame + 1) % 3
        lay.letters.forEach((l, i) => {
          const jitter = l.stroke * 0.05
          const paths = strokeRefs.current[i] || []
          l.strokes.forEach((d, j) => {
            paths[j]?.setAttribute("d", amrPath(d, l.m, jitter, frame * 7 + 1 + i))
          })
        })
      }
      raf = requestAnimationFrame(tick)
    }
    raf = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(raf)
  }, [])

  const onPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const x = e.clientX
    const y = e.clientY
    const now = performance.now()
    const prev = pointerRef.current
    const vx = prev ? ((x - prev.x) / Math.max(1, now - prev.t)) * 1000 : 0
    pointerRef.current = { x, y, vx: prev ? prev.vx * 0.5 + vx * 0.5 : 0, t: now }
  }

  if (phase === "done") return null

  const loading = phase === "load"
  const { R } = layout
  const current = pct > 50 ? 1 : 0
  const ringStroke = R * 0.12
  const counter = amrLine(amrCounter(pct), 0, -R * 0.06, R * 0.3)

  return (
    <div
      ref={rootRef}
      className="amr-root"
      data-phase={phase}
      style={
        {
          "--amr-rise": 0,
          "--amr-r": R.toFixed(1) + "px",
          "--amr-cover": layout.cover.toFixed(3),
          "--amr-paper": COLORS.paper,
          "--amr-ink": COLORS.ink,
          "--amr-serif": SERIF_STACK,
        } as React.CSSProperties
      }
      onPointerMove={onPointerMove}
      onPointerLeave={() => {
        pointerRef.current = null
      }}
    >
      <style>{AMR_CSS}</style>

      <div
        className="amr-gate"
        role="progressbar"
        aria-label="Carregando o site da filial Sete Quedas"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={pct}
      >
        <svg
          className="amr-stage"
          style={{ visibility: size ? "visible" : "hidden" }}
          viewBox={"0 0 " + (size?.w ?? 1280) + " " + (size?.h ?? 800)}
          aria-hidden="true"
        >
          <g transform={"translate(" + layout.cx.toFixed(1) + " " + layout.cy.toFixed(1) + ")"}>
            <g className="amr-rise">
              <g className="amr-sun-scale">
                <circle className="amr-ring" r={R} strokeWidth={Math.max(1.5, ringStroke * 0.12)} />
                <circle className="amr-ring amr-ring-2" r={R} strokeWidth={Math.max(1.5, ringStroke * 0.09)} />
                <circle className="amr-ring amr-ring-3" r={R} strokeWidth={Math.max(1, ringStroke * 0.06)} />
                <circle r={R} fill={COLORS.sun} />
              </g>
              <g className="amr-logo">
                <SeteQuedasLogo r={R} />
                <CapoeiraFigures r={R} />
                <path d={counter.d} fill="none" stroke={COLORS.ink} strokeWidth={R * 0.055} strokeLinecap="round" strokeLinejoin="round" />
                <text className="amr-caption" y={R * 0.36} textAnchor="middle" fontSize={R * 0.09}>
                  {CAPTION}
                </text>
              </g>
            </g>
          </g>

          {layout.words.map((word, w) => (
            <g key={word.text} className="amr-word" data-on={w === current} strokeWidth={word.stroke.toFixed(2)}>
            {layout.letters.map((l, i) =>
              l.word !== w ? null : (
              <g
                key={i}
                className="amr-fly"
                style={{ "--fx": l.fx.toFixed(1) + "px", "--fy": l.fy.toFixed(1) + "px", "--fr": l.fr.toFixed(1) + "deg" } as React.CSSProperties}
              >
                <g
                  ref={(el) => {
                    letterRefs.current[i] = el
                  }}
                  className="amr-letter"
                  onPointerEnter={() => kick(i, 0.5)}
                  onClick={(e) => {
                    e.stopPropagation()
                    kick(i, 1.1)
                  }}
                >
                  {l.strokes.map((d, j) => (
                    <path
                      key={j}
                      ref={(el) => {
                        if (!strokeRefs.current[i]) strokeRefs.current[i] = []
                        strokeRefs.current[i][j] = el
                      }}
                      d={amrPath(d, l.m, l.stroke * 0.05, 1 + i)}
                      pathLength={1}
                      strokeDasharray="1 1"
                      style={{ strokeDashoffset: 1, opacity: 0 }}
                    />
                  ))}
                  {l.strokes.map((d, j) => (
                    <path key={"hit" + j} className="amr-hit" d={amrPath(d, l.m, 0, 0)} strokeWidth={l.stroke * 1.6} />
                  ))}
                </g>
              </g>
            ),
            )}
            </g>
          ))}
        </svg>

        <svg className="amr-grain" aria-hidden="true">
          <filter id={uid + "-grain"}>
            <feTurbulence type="fractalNoise" baseFrequency="0.85" numOctaves={2} stitchTiles="stitch" />
            <feColorMatrix type="saturate" values="0" />
          </filter>
          <rect width="100%" height="100%" filter={"url(#" + uid + "-grain)"} />
        </svg>

        {SOUNDTRACK.length > 0 && <p className="amr-hint">Clique na tela para liberar a trilha sonora</p>}

        <span className="amr-sr" aria-live="polite">
          {loading ? "" : "Site carregado"}
        </span>
      </div>

    </div>
  )
}
