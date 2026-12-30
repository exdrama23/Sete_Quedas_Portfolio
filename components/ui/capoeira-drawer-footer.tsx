"use client"

// Adaptado de "Paper Plane Drawer Footer" (21st.dev, @kedhareswer).
import { useEffect, useId, useRef, useState } from "react"
import Image from "next/image"
import Link from "next/link"

import { navItems } from "@/data/navigation"

/** Pulling the drawer out takes this long; pushing it back in is quicker. */
export const OPEN_MS = 900
export const CLOSE_MS = 370
/** A new cord leaves once the drawer is out, and glides for FLIGHT_MS. */
export const FLIGHT_MS = 1200
/** y of the ground line in the name drawing (viewBox 0 0 1000 215). */
const GROUND = 189
export const clamp01 = (v: number) => (v < 0 ? 0 : v > 1 ? 1 : v)
/** Where p sits between a and b, 0..1. */
export const seg = (p: number, a: number, b: number) => clamp01((p - a) / (b - a))
export const easeInOut = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2)

export type Flight = {
  /** where the cord leaves the drawer and where its arc bends, as fractions of the drawer (x of width, y of height) */
  from: [number, number]
  bend: [number, number]
  /** where its loop lands along the ground line under the name (fraction of the name's width) */
  land: number
}

/** One new cord per opening, thrown from inside the drawer onto these spots in turn. */
export const FLIGHTS: Flight[] = [
  { from: [0.1, 0.95], bend: [0.3, -0.6], land: 0.7 },
  { from: [0.9, 0.95], bend: [0.68, -0.5], land: 0.28 },
  { from: [0.62, 0.95], bend: [0.3, -0.7], land: 0.16 },
  { from: [0.35, 0.95], bend: [0.7, -0.7], land: 0.84 },
  { from: [0.78, 0.95], bend: [0.55, -0.6], land: 0.5 },
]

type Point = [number, number]
/** The drawer's size and the ground line under the name, in footer px. */
export type Stage = { w: number; h: number; groundX: number; groundY: number; groundW: number }

const ROPE_POINTS = 90

const toPath = (pts: Point[]) => pts.map(([x, y], i) => (i ? "L" : "M") + x.toFixed(1) + " " + y.toFixed(1)).join("")

/** Where the tip of a cord is t (0..1) through its throw. */
export function poseAt(f: Flight, t: number, stage: Stage, radius: number): Point {
  const { w, h, groundX, groundY, groundW } = stage
  const s = 1 - (1 - clamp01(t)) ** 2
  const u = 1 - s
  return [
    u * u * f.from[0] * w + 2 * u * s * f.bend[0] * w + s * s * (groundX + f.land * groundW),
    u * u * f.from[1] * h + 2 * u * s * f.bend[1] * h + s * s * (groundY - radius),
  ]
}

/**
 * The cord t (0..1) into its throw: in the air it trails along the path of its tip, whipping;
 * as it lands it settles into a lasso loop on the ground. Points run from head to tail.
 */
export function ropeAt(f: Flight, t: number, stage: Stage) {
  const radius = Math.min(11, Math.max(4.5, stage.w * 0.0085))
  const len = Math.min(270, Math.max(90, stage.w * 0.19))
  const a = len * 0.13
  const settle = seg(t, 0.6, 1) ** 2 * (3 - 2 * seg(t, 0.6, 1))
  const points: Point[] = []
  for (let i = 0; i < ROPE_POINTS; i++) {
    const u = i / (ROPE_POINTS - 1)
    const [ax, ay] = poseAt(f, t - u * 0.3, stage, radius)
    const whip = Math.sin(u * 11 - t * 16) * len * 0.07 * u * (1 - settle)
    // a curtate cycloid: two ends lying on the ground and a loop standing between them
    const q = (0.5 - u) * Math.PI * 2.5
    const rx = stage.groundX + f.land * stage.groundW + a * q - a * 2.6 * Math.sin(q)
    const ry = stage.groundY - radius - len * 0.13 * (1 + Math.cos(q))
    points.push([ax * (1 - settle) + rx * settle, ay * (1 - settle) + ry * settle + whip])
  }
  const wake: Point[] = []
  for (let i = 0; i <= 16; i++) wake.push(poseAt(f, t - 0.55 + (i / 16) * 0.4, stage, radius))
  return { points, radius, trail: toPath(wake), trailOpacity: 0.6 * (1 - settle), air: 1 - settle }
}

/** The twisted lay of a cord: slanted strands every few px along its centre line, and the light and shade on it. */
export function twist(points: Point[], radius: number) {
  const step = radius * 0.95
  let groove = ""
  let strand = ""
  let shine = ""
  const light: Point[] = []
  const shade: Point[] = []
  let next = step / 2
  let walked = 0
  for (let i = 1; i < points.length; i++) {
    const [x0, y0] = points[i - 1]
    const [x1, y1] = points[i]
    const d = Math.hypot(x1 - x0, y1 - y0)
    if (d < 0.01) continue
    const tx = (x1 - x0) / d
    const ty = (y1 - y0) / d
    // the normal that points up the screen, so the light always falls from above
    const up = tx < 0 ? -1 : 1
    const nx = ty * up
    const ny = -tx * up
    light.push([x1 + nx * radius * 0.4, y1 + ny * radius * 0.4])
    shade.push([x1 - nx * radius * 0.5, y1 - ny * radius * 0.5])
    for (; next <= walked + d; next += step) {
      const k = (next - walked) / d
      const x = x0 + (x1 - x0) * k
      const y = y0 + (y1 - y0) * k
      const at = (across: number, along: number) =>
        (x + nx * radius * across + tx * radius * along).toFixed(1) + " " + (y + ny * radius * across + ty * radius * along).toFixed(1)
      groove += "M" + at(-0.9, -0.95) + "Q" + at(0, -0.05) + " " + at(0.9, 0.45)
      strand += "M" + at(-0.72, -0.4) + "Q" + at(0.05, 0.4) + " " + at(0.72, 0.85)
      shine += "M" + at(0.1, 0.3) + "L" + at(0.55, 0.72)
    }
    walked += d
  }
  return { core: toPath(points), groove, strand, shine, light: toPath(light), shade: toPath(shade) }
}

/** A knot with a frayed tip, at an end of the cord, facing away from it. */
function placeKnot(el: Element, end: Point, before: Point, radius: number) {
  const angle = (Math.atan2(end[1] - before[1], end[0] - before[0]) * 180) / Math.PI
  el.setAttribute("transform", "translate(" + end[0].toFixed(1) + " " + end[1].toFixed(1) + ") rotate(" + angle.toFixed(1) + ") scale(" + (radius / 10).toFixed(3) + ")")
}

/** The pull rope, edge to edge: it sags a little and bends `tug` px towards the hand at `grab`. */
function handleCord(width: number, grab: number, tug: number) {
  const count = Math.max(40, Math.round(width / 9))
  const points: Point[] = Array.from({ length: count + 1 }, (_, i) => {
    const t = i / count
    const x = width * t
    const bend = Math.exp(-(((x - grab) / (width * 0.16 || 1)) ** 2)) * Math.min(1, t * 8, (1 - t) * 8)
    return [x, 17 + 32 * t * (1 - t) + tug * bend]
  })
  return twist(points, 6.5)
}

/** How long an instrument takes to come to rest, and how much later than the one before it starts. */
const SETTLE_MS = 1100
const SETTLE_STAGGER = [120, 300, 40, 220, 380, 170]

/** Where instrument i lies after the drawer's nth opening, off its spot in the CSS: px, px, degrees. */
const restingPlace = (n: number, i: number) =>
  n === 0 ? [0, 0, 0] : [(noise(n * 17 + i) - 0.5) * 18, (noise(n * 31 + i + 50) - 0.5) * 12, (noise(n * 47 + i + 90) - 0.5) * 10]

/* ------------------------------------------------------------- content */

/** The instruments thrown into the drawer; where each one lies is set in CSS (.ppd-item-<id>). */
const INSTRUMENTS = [
  { id: "berimbau", name: "Berimbau", line: "comanda a roda.", width: 560, height: 466 },
  { id: "atabaque", name: "Atabaque", line: "o coração do toque.", width: 425, height: 560 },
  { id: "pandeiro", name: "Pandeiro", line: "o ritmo que segura o jogo.", width: 560, height: 466 },
  { id: "agogo", name: "Agogô", line: "o sino da roda.", width: 560, height: 466 },
  { id: "caxixi", name: "Caxixi", line: "o chocalho da ginga.", width: 560, height: 466 },
  { id: "reco-reco", name: "Reco-reco", line: "o chiado do jogo.", width: 560, height: 466 },
]

export type CapoeiraDrawerFooterProps = {
  /** "discreto": only the rope shows, stuck to the bottom of the screen; pull it up for the footer, down for the drawer. */
  variant?: "discreto"
  /** Short line under the copyright. */
  tagline?: string
}

const COLUMNS = [
  { title: "Navegar", links: navItems.slice(0, 3) },
  { title: "Comunidade", links: navItems.slice(3) },
  {
    title: "Participe",
    links: [
      { id: "contato", label: "Fale conosco", path: "/#contato" },
      { id: "entrar", label: "Entrar", path: "/login" },
    ],
  },
]

/* ------------------------------------------------------------- drawings */

// Dry-brush scratches and grain cut into the name, and the pebbles and tufts under it. Deterministic.
const noise = (i: number) => {
  const v = Math.sin(i * 127.1 + 311.7) * 43758.5453
  return v - Math.floor(v)
}
const SCRATCHES = Array.from({ length: 170 }, (_, i) => ({
  x: noise(i) * 1000 - 40,
  y: 24 + noise(i + 500) * 166,
  length: 14 + noise(i + 900) ** 2 * 120,
  width: 0.6 + noise(i + 1300) ** 2 * 3,
  tilt: (noise(i + 1700) - 0.5) * 4,
}))
const GRAIN = Array.from({ length: 420 }, (_, i) => ({ x: noise(i + 2100) * 1000, y: 28 + noise(i + 2600) * 160, r: 0.4 + noise(i + 3100) }))
const TUFTS = [62, 168, 186, 305, 372, 452, 590, 668, 742, 862, 958]
const PEBBLES = [
  [118, 200, 7, 4],
  [262, 196, 5, 3],
  [281, 204, 8, 5],
  [296, 199, 6, 4],
  [521, 203, 7, 5],
  [534, 196, 8, 5],
  [804, 204, 10, 6],
  [912, 200, 9, 6],
]

/* ------------------------------------------------------------- styles */

const CSS =
  ".ppd-root{--ppd-face:#0b0b0d;--ppd-h:clamp(270px,30svh,520px);--ppd-hi:#c79a55;--ppd-name:#e0a800;--ppd-ink:#fdf6e3;--ppd-muted:#a8a29e;--ppd-accent:#f59e0b;--ppd-gutter:24px;position:relative;isolation:isolate;overflow:hidden;width:100%;flex:none;margin-top:auto;overflow-anchor:none;display:flex;flex-direction:column;background:var(--ppd-face);color:var(--ppd-ink)}" +
  ".ppd-root *{box-sizing:border-box}" +
  ".ppd-root svg{max-width:none}" +
  ".ppd-desk{position:relative;flex:none;height:0;overflow:hidden}" +
  ".ppd-box{position:absolute;left:-24px;right:-24px;bottom:0;transform-origin:50% 100%;height:var(--ppd-h);overflow:hidden;background:#4a301c;visibility:hidden}" +
  ".ppd-photos{object-fit:cover;object-position:50% 35%;pointer-events:none;user-select:none;filter:brightness(.34) saturate(.8)}" +
  ".ppd-item{position:absolute;display:block;border:0;padding:0;background:none;cursor:pointer;-webkit-tap-highlight-color:transparent}" +
  ".ppd-item:focus-visible{outline:none}" +
  ".ppd-item:focus-visible img{filter:drop-shadow(0 0 3px #f59e0b) drop-shadow(0 0 3px #f59e0b)}" +
  ".ppd-photo{display:block;transform:rotate(var(--r));transition:transform .25s ease}" +
  ".ppd-photo img{display:block;width:100%;height:auto;filter:drop-shadow(0 8px 8px rgba(0,0,0,.6));user-select:none}" +
  ".ppd-caption{position:absolute;left:50%;bottom:-4px;width:max-content;max-width:210px;transform:translate(-50%,6px);padding:6px 10px;border-radius:8px;background:rgba(11,11,13,.94);border:1px solid rgba(224,168,0,.5);color:var(--ppd-ink);font-size:12px;line-height:16px;text-align:center;opacity:0;pointer-events:none;transition:opacity .2s,transform .25s}" +
  ".ppd-caption strong{display:block;color:var(--ppd-name);font-size:13px}" +
  ".ppd-item[data-lifted=true],.ppd-item:focus-visible{z-index:2}" +
  ".ppd-item[data-lifted=true] .ppd-photo,.ppd-item:focus-visible .ppd-photo{transform:translateY(-12px) rotate(0deg) scale(1.12)}" +
  ".ppd-item[data-lifted=true] .ppd-caption,.ppd-item:focus-visible .ppd-caption{opacity:1;transform:translate(-50%,0)}" +
  "@media (hover:hover){.ppd-item:hover{z-index:2}.ppd-item:hover .ppd-photo{transform:translateY(-12px) rotate(0deg) scale(1.12)}.ppd-item:hover .ppd-caption{opacity:1;transform:translate(-50%,0)}}" +
  ".ppd-item-berimbau{left:8%;top:9%;width:33%;--r:-9deg}.ppd-item-atabaque{left:39%;top:6%;width:24%;--r:7deg}.ppd-item-pandeiro{left:61%;top:13%;width:31%;--r:12deg}" +
  ".ppd-item-agogo{left:8%;top:55%;width:31%;--r:8deg}.ppd-item-caxixi{left:36%;top:58%;width:29%;--r:-13deg}.ppd-item-reco-reco{left:62%;top:52%;width:30%;--r:-5deg}" +
  "@media (min-width:768px){.ppd-item-berimbau{left:4%;top:17%;width:15%}.ppd-item-atabaque{left:21%;top:21%;width:10%}.ppd-item-pandeiro{left:34%;top:11%;width:14%}.ppd-item-agogo{left:50%;top:32%;width:14%}.ppd-item-caxixi{left:66%;top:12%;width:13%}.ppd-item-reco-reco{left:80%;top:27%;width:15%}}" +
  "@media (max-width:767px){.ppd-item-berimbau .ppd-caption,.ppd-item-agogo .ppd-caption{left:0;translate:50% 0}.ppd-item-pandeiro .ppd-caption,.ppd-item-reco-reco .ppd-caption{left:100%;translate:-50% 0}}" +
  "@media (prefers-reduced-motion:reduce){.ppd-photo,.ppd-caption{transition:none}}" +
  ".ppd-ropes{position:absolute;left:0;top:0;width:100%;height:100%;z-index:3;overflow:visible;pointer-events:none;fill:none;stroke-linecap:round;stroke-linejoin:round}" +
  ".ppd-wall{position:absolute;top:0;bottom:0;width:7%;pointer-events:none}" +
  ".ppd-shade{position:absolute;inset:0;pointer-events:none;background:linear-gradient(rgba(10,6,3,.6),rgba(10,6,3,0) 22%),linear-gradient(0deg,rgba(10,6,3,.4),rgba(10,6,3,0) 64px)}" +
  ".ppd-front{position:relative;z-index:2;display:flex;flex-direction:column;background:var(--ppd-face)}" +
  ".ppd-inner{display:flex;flex-direction:column;padding-bottom:clamp(20px,3.2vw,48px)}" +
  ".ppd-lip{position:absolute;left:0;right:0;top:-1px;height:3px;background:linear-gradient(90deg,transparent,var(--ppd-hi) 12%,var(--ppd-hi) 88%,transparent);opacity:.55}" +
  ".ppd-handle{position:relative;display:block;width:100%;height:66px;border:0;padding:0;background:none;cursor:grab;touch-action:none;user-select:none;-webkit-tap-highlight-color:transparent}" +
  ".ppd-handle:active{cursor:grabbing}" +
  ".ppd-handle:focus-visible{outline:2px solid var(--ppd-accent);outline-offset:-3px}" +
  ".ppd-handle svg{position:absolute;left:0;top:0;width:100%;height:100%;overflow:visible;fill:none;stroke-linecap:round;stroke-linejoin:round}" +
  ".ppd-label{position:absolute;left:0;right:0;bottom:4px;color:var(--ppd-hi);font-size:11px;letter-spacing:.08em;text-transform:uppercase;font-weight:600}" +
  ".ppd-grid{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));column-gap:16px;row-gap:28px;padding:0 var(--ppd-gutter);margin-top:clamp(16px,1.8vw,28px)}" +
  ".ppd-brand{grid-column:1/-1}" +
  "@media (min-width:768px){.ppd-root{--ppd-gutter:clamp(20px,12vw,220px)}.ppd-grid{grid-template-columns:1.8fr 1fr 1fr 1fr}.ppd-brand{grid-column:auto}}" +
  ".ppd-copy{margin:0;font-size:11px;line-height:16px;letter-spacing:.08em;text-transform:uppercase;font-weight:600;color:var(--ppd-accent)}" +
  ".ppd-tag{margin:14px 0 0;font-size:13px;line-height:18px;color:var(--ppd-muted);white-space:pre-line;overflow-wrap:anywhere}" +
  ".ppd-col h3{margin:0;font-size:14px;line-height:20px;font-weight:500;color:var(--ppd-ink)}" +
  ".ppd-col ul{list-style:none;margin:10px 0 0;padding:0;display:grid;gap:4px}" +
  ".ppd-col a{display:inline-block;font-size:13px;line-height:24px;color:var(--ppd-muted);text-decoration:none;transition:color .2s}" +
  ".ppd-col a:hover{color:var(--ppd-accent)}" +
  ".ppd-col a:focus-visible{outline:2px solid var(--ppd-accent);outline-offset:2px;border-radius:2px}" +
  ".ppd-word{display:block;width:100%;height:auto;max-height:26svh;margin-top:clamp(28px,2.6vw,40px);padding:0 clamp(12px,4vw,64px)}" +
  ".ppd-root.ppd-discreet{position:sticky;bottom:0;z-index:40;background:transparent;overflow-anchor:none}" +
  ".ppd-root.ppd-discreet[data-open=true]{background:var(--ppd-face);box-shadow:0 -10px 30px rgba(0,0,0,.45)}" +
  ".ppd-discreet .ppd-front{background:transparent}" +
  ".ppd-discreet .ppd-lip{display:none}" +
  ".ppd-discreet .ppd-handle{height:52px}" +
  ".ppd-discreet .ppd-more{height:0;overflow:hidden;visibility:hidden}" +
  "@media (prefers-reduced-motion:reduce){.ppd-col a{transition:none}}"

/* ------------------------------------------------------------- component */

type RopeState = { state: "hidden" | "flying" | "landed"; t0: number }

export default function CapoeiraDrawerFooter({ tagline = "Feito com axé.", variant }: CapoeiraDrawerFooterProps) {
  const discreet = variant === "discreto"
  const rootRef = useRef<HTMLElement>(null)
  const boxRef = useRef<HTMLDivElement>(null)
  const deskRef = useRef<HTMLDivElement>(null)
  const moreRef = useRef<HTMLDivElement>(null)
  const innerRef = useRef<HTMLDivElement>(null)
  const farKnotRef = useRef<SVGGElement>(null)
  const handleRef = useRef<HTMLButtonElement>(null)
  const cordRef = useRef<SVGSVGElement>(null)
  const labelRef = useRef<HTMLSpanElement>(null)
  const [lifted, setLifted] = useState<string | null>(null)
  const wordRef = useRef<SVGSVGElement>(null)
  const layerRef = useRef<SVGSVGElement>(null)
  const ropeRefs = useRef<(SVGGElement | null)[]>([])
  const api = useRef<{
    click: (pointer: boolean) => void
    step: (direction: 1 | -1) => void
    down: (x: number, y: number) => void
    move: (x: number, y: number) => void
    up: () => void
  } | null>(null)
  const uid = useId().replace(/[^a-zA-Z0-9_-]/g, "")
  const rough = "ppd-rough-" + uid
  const scratch = "ppd-scratch-" + uid
  const gold = "ppd-gold-" + uid

  useEffect(() => {
    const root = rootRef.current!
    const box = boxRef.current!
    const desk = deskRef.current!
    const more = moreRef.current!
    const inner = innerRef.current!
    const handle = handleRef.current!
    const cord = cordRef.current!
    const farKnot = farKnotRef.current!
    const label = labelRef.current
    const items = [...box.querySelectorAll<HTMLElement>(".ppd-item")]
    const word = wordRef.current!
    const layer = layerRef.current!
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)")

    // where the rope has been pulled to: 1 drawer out · 0 shut · -1 whole footer out (discreet only)
    let v = 0
    const lowest = discreet ? -1 : 0
    let tween: { from: number; to: number; t0: number; ms: number } | null = null
    let drag: { x: number; y: number; lastY: number; from: number; moved: boolean } | null = null
    let swallowClick = false
    let w = 0
    let h = 0
    let openings = 0
    let openedAt = 0
    let launches = 0
    let launchAt = -1
    let raf = 0
    let tug = 0
    let grab = 0
    let spring = 0
    const ropes: RopeState[] = FLIGHTS.map(() => ({ state: "hidden", t0: 0 }))

    const drawCord = () => {
      const lay = handleCord(w, grab, tug)
      for (const el of cord.querySelectorAll("[data-part]")) el.setAttribute("d", lay[el.getAttribute("data-part") as keyof typeof lay])
      farKnot.setAttribute("transform", "translate(" + (w - 12) + " 18)")
    }

    const measure = () => {
      w = root.clientWidth
      h = box.clientHeight
      drawCord()
    }

    const paint = (now: number) => {
      const p = Math.max(0, v)
      // shut, the drawer takes no room and shows nothing
      desk.style.height = (p * h).toFixed(1) + "px"
      box.style.visibility = p > 0 ? "visible" : "hidden"
      if (discreet) {
        const q = Math.max(0, -v)
        more.style.height = (q * inner.offsetHeight).toFixed(1) + "px"
        more.style.visibility = q > 0 ? "visible" : "hidden"
        root.dataset.open = String(v !== 0)
      }
      // the ginga step: one side and back, only when the drawer runs out on its own
      const s = tween && tween.to === 1 && !reduce.matches ? clamp01((now - tween.t0) / tween.ms) : 0
      const sway = Math.sin(Math.PI * 2 * s) * (1 - 0.35 * s)
      box.style.transform = sway ? "translateX(" + (sway * 20).toFixed(2) + "px) rotate(" + (sway * 0.8).toFixed(3) + "deg) scale(" + (1 + Math.abs(sway) * 0.03).toFixed(4) + ")" : ""
      // loose in the drawer: each instrument slides from where it lay, rocks and settles in a new place, in its own time
      items.forEach((item, i) => {
        if (reduce.matches || openings === 0) return
        const t = clamp01((now - openedAt - SETTLE_STAGGER[i]) / SETTLE_MS)
        const from = restingPlace(openings - 1, i)
        const to = restingPlace(openings, i)
        const k = easeInOut(clamp01(t * 1.6))
        const rock = Math.sin(t * Math.PI * (3 + (i % 3))) * (1 - t) ** 2
        const side = i % 2 ? 1 : -1
        const at = (axis: number) => from[axis] + (to[axis] - from[axis]) * k
        const photo = item.firstElementChild as HTMLElement
        photo.style.translate = (at(0) + rock * side * 22).toFixed(2) + "px " + (at(1) - Math.abs(rock) * 10).toFixed(2) + "px"
        photo.style.rotate = (at(2) + rock * side * 11).toFixed(2) + "deg"
      })
      // cords show only while the drawer is out
      layer.style.display = p > 0 ? "" : "none"
      layer.style.opacity = p.toFixed(3)
      if (p === 0) return
      // they land under the name; where the name is put away (discreet), along the floor of the drawer
      let stage: Stage = { w, h, groundX: w * 0.04, groundY: p * h - 6, groundW: w * 0.92 }
      if (!discreet) {
        // the name moves as the drawer grows, so the ground line is read from the page each frame
        const base = root.getBoundingClientRect()
        const name = word.getScreenCTM()
        if (!name) return
        stage = { w, h, groundX: name.e - base.left, groundY: name.f + name.d * GROUND - base.top, groundW: name.a * 1000 }
      }
      ropes.forEach((rope, i) => {
        const g = ropeRefs.current[i]
        if (!g) return
        if (rope.state === "hidden") {
          g.style.display = "none"
          return
        }
        const t = rope.state === "landed" ? 1 : (now - rope.t0) / FLIGHT_MS
        if (t >= 1) rope.state = "landed"
        const q = ropeAt(FLIGHTS[i], t, stage)
        const lay = twist(q.points, q.radius)
        g.style.display = ""
        const draw = (part: string, d: string, width: number) => {
          for (const el of g.querySelectorAll('[data-part="' + part + '"]')) {
            el.setAttribute("d", d)
            el.setAttribute("stroke-width", width.toFixed(2))
          }
        }
        const r = q.radius
        draw("outline", lay.core, r * 2 + 3)
        draw("core", lay.core, r * 2)
        draw("shade", lay.shade, r * 0.8)
        draw("groove", lay.groove, r * 0.34)
        draw("strand", lay.strand, r * 0.5)
        draw("light", lay.light, r * 0.45)
        draw("shine", lay.shine, r * 0.22)
        draw("shadow", lay.core, r * 2.1)
        const shadow = g.querySelector<SVGElement>('[data-part="shadow"]')!
        shadow.style.transform = "translate(" + (-q.air * 36).toFixed(1) + "px," + (6 + q.air * 60).toFixed(1) + "px)"
        shadow.style.opacity = (0.55 - q.air * 0.3).toFixed(3)
        const trail = g.querySelector("[data-trail]")!
        trail.setAttribute("d", q.trail)
        trail.setAttribute("opacity", q.trailOpacity.toFixed(3))
        const n = q.points.length
        placeKnot(g.querySelector("[data-head]")!, q.points[0], q.points[4], r)
        placeKnot(g.querySelector("[data-tail]")!, q.points[n - 1], q.points[n - 5], r)
      })
    }

    const launch = (now: number) => {
      const i = launches % FLIGHTS.length
      // a cord already resting in this spot stays put; it is only recycled while the drawer is shut
      if (ropes[i].state !== "hidden") return
      launches++
      ropes[i] = reduce.matches ? { state: "landed", t0: now } : { state: "flying", t0: now }
    }

    const shut = () => {
      // drawer fully in: finish any flight out of sight, and free the next spot once every spot is used
      for (const rope of ropes) if (rope.state === "flying") rope.state = "landed"
      const next = launches % FLIGHTS.length
      if (launches >= FLIGHTS.length) ropes[next] = { state: "hidden", t0: 0 }
    }

    const setValue = (next: number) => {
      if (v <= 0 && next > 0) {
        openings++
        openedAt = performance.now()
      }
      if (v > 0 && next <= 0) {
        shut()
        setLifted(null)
        launchAt = -1
      }
      v = next
    }

    const describe = () => {
      handle.setAttribute("aria-expanded", String(v !== 0))
      if (label) label.textContent = v > 0 ? "Fechar a gaveta" : "Puxe para abrir a gaveta"
    }

    // the rope has come to rest: throw a cord into an open drawer and bring the footer into view
    const settled = () => {
      describe()
      if (v !== 1) return
      launchAt = performance.now() + (reduce.matches ? 0 : 150)
      if (!discreet) root.scrollIntoView({ block: "end", behavior: reduce.matches ? "auto" : "smooth" })
    }

    const tick = (now: number) => {
      if (tween) {
        const t = clamp01((now - tween.t0) / tween.ms)
        setValue(tween.from + (tween.to - tween.from) * easeInOut(t))
        if (t === 1) {
          tween = null
          settled()
        }
      }
      if (launchAt >= 0 && now >= launchAt) {
        launchAt = -1
        if (v > 0) launch(now)
      }
      paint(now)
      const settling = v > 0 && !reduce.matches && now - openedAt < SETTLE_MS + Math.max(...SETTLE_STAGGER)
      const busy = settling || tween !== null || launchAt >= 0 || ropes.some((rope) => rope.state === "flying")
      raf = busy ? requestAnimationFrame(tick) : 0
    }
    const wake = () => {
      if (!raf) raf = requestAnimationFrame(tick)
    }

    const goTo = (to: number) => {
      launchAt = -1
      if (reduce.matches || to === v) {
        tween = null
        setValue(to)
        settled()
      } else {
        const ms = Math.max(280, (to > v ? OPEN_MS : CLOSE_MS) * Math.abs(to - v))
        tween = { from: v, to, t0: performance.now(), ms }
      }
      wake()
    }

    const release = (from: number) => {
      cancelAnimationFrame(spring)
      const start = performance.now()
      const step = (now: number) => {
        const t = reduce.matches ? 1 : clamp01((now - start) / 600)
        tug = from * Math.cos(t * Math.PI * 3.5) * (1 - t) ** 2
        drawCord()
        if (t < 1) spring = requestAnimationFrame(step)
      }
      spring = requestAnimationFrame(step)
    }

    const up = () => {
      if (!drag) return
      const { from, moved } = drag
      drag = null
      if (!moved) return
      swallowClick = true
      release(tug)
      // a quarter of the way is enough to carry on; less goes back where it was
      const travelled = v - from
      const to = Math.abs(travelled) < 0.25 ? Math.round(from) : travelled > 0 ? Math.ceil(v) : Math.floor(v)
      goTo(to + 0)
    }

    api.current = {
      down: (x, y) => {
        cancelAnimationFrame(spring)
        tween = null
        swallowClick = false
        grab = x - root.getBoundingClientRect().left
        drag = { x, y, lastY: y, from: v, moved: false }
      },
      // the drawer (or the footer) follows the hand
      move: (x, y) => {
        if (!drag) return
        if (!drag.moved && Math.abs(y - drag.y) < 6) return
        const dy = y - drag.lastY
        drag.moved = true
        drag.lastY = y
        const onDrawer = v > 0 || (v === 0 && dy > 0)
        // the discreet rope sits on the bottom edge: there is little room to pull down
        const reach = onDrawer ? (discreet ? 90 : h) : inner.offsetHeight
        setValue(Math.min(1, Math.max(lowest, v + dy / (reach || 1))))
        grab = x - root.getBoundingClientRect().left
        tug = Math.min(22, Math.max(-14, (y - drag.y) * 0.1))
        drawCord()
        wake()
      },
      up,
      // a tap or a key press; the click that ends a drag has already been handled
      click: (pointer) => {
        const afterDrag = swallowClick && pointer
        swallowClick = false
        if (afterDrag) return
        goTo((tween ? tween.to : v) === 0 ? 1 : 0)
        release(18)
      },
      step: (direction) => goTo(direction > 0 ? (v < 0 ? 0 : 1) : v > 0 ? 0 : lowest),
    }

    measure()
    paint(performance.now())
    const ro = new ResizeObserver(() => {
      measure()
      paint(performance.now())
    })
    ro.observe(root)
    ro.observe(inner)
    return () => {
      ro.disconnect()
      cancelAnimationFrame(raf)
      cancelAnimationFrame(spring)
      api.current = null
    }
  }, [discreet])

  return (
    <footer
      ref={rootRef}
      className={"ppd-root font-sans" + (discreet ? " ppd-discreet" : "")}
    >
      <style>{CSS}</style>

      {/* the drawer box, out of sight until the handle is pressed */}
      <div ref={deskRef} className="ppd-desk">
        <div ref={boxRef} className="ppd-box">
          <Image src="/gaveta-capoeira.webp" alt="" fill sizes="(max-width: 767px) 150vw, 100vw" className="ppd-photos" draggable={false} />
          <div className="ppd-wall" style={{ left: 0, background: "linear-gradient(90deg,rgba(40,24,12,.4),rgba(40,24,12,0))" }} />
          <div className="ppd-wall" style={{ right: 0, background: "linear-gradient(270deg,rgba(40,24,12,.4),rgba(40,24,12,0))" }} />
          <div className="ppd-shade" />
          {INSTRUMENTS.map((item) => (
            <button
              key={item.id}
              type="button"
              className={"ppd-item ppd-item-" + item.id}
              data-lifted={lifted === item.id}
              onClick={() => setLifted((current) => (current === item.id ? null : item.id))}
            >
              <span className="ppd-photo">
                <Image src={"/instrumentos/" + item.id + ".webp"} alt="" width={item.width} height={item.height} sizes="(max-width: 767px) 40vw, 16vw" draggable={false} />
              </span>
              <span className="ppd-caption">
                <strong>{item.name}</strong> {item.line}
              </span>
            </button>
          ))}
        </div>
      </div>

      {/* the drawer front: the rope, then the footer itself */}
      <div className="ppd-front">
        <span className="ppd-lip" aria-hidden="true" />
        <button
          ref={handleRef}
          type="button"
          className="ppd-handle"
          aria-expanded={false}
          aria-label={
            discreet
              ? "Corda do rodapé: Enter abre a gaveta, seta para cima mostra o rodapé"
              : "Corda da gaveta: puxe para baixo ou pressione Enter"
          }
          onClick={(e) => api.current?.click(e.detail > 0)}
          onKeyDown={(e) => {
            if (e.key !== "ArrowDown" && e.key !== "ArrowUp") return
            e.preventDefault()
            api.current?.step(e.key === "ArrowDown" ? 1 : -1)
          }}
          onPointerDown={(e) => {
            e.currentTarget.setPointerCapture(e.pointerId)
            api.current?.down(e.clientX, e.clientY)
          }}
          onPointerMove={(e) => api.current?.move(e.clientX, e.clientY)}
          onPointerUp={() => api.current?.up()}
          onPointerCancel={() => api.current?.up()}
        >
          <svg ref={cordRef} aria-hidden="true">
            <path data-part="core" stroke="#3b2503" strokeWidth="16" />
            <path data-part="core" stroke="#a8700d" strokeWidth="13" />
            <path data-part="groove" stroke="#5a3a04" strokeWidth="2.2" />
            <path data-part="strand" stroke="#eab12e" strokeWidth="3.2" />
            <path data-part="shine" stroke="#fffbe6" strokeWidth="1.5" />
            {["near", "far"].map((end) => (
              <g key={end} ref={end === "far" ? farKnotRef : undefined} transform="translate(12 18)">
                <circle r="10" fill="#c98d22" stroke="#3b2503" strokeWidth="2" />
                <path d="M-7-3q7 6 14 0M-7 3q7 6 14 0" stroke="#5a3a04" strokeWidth="2" />
                <path d="M-4-6q3-3 7-1" stroke="#fffbe6" strokeWidth="2" />
              </g>
            ))}
          </svg>
          {!discreet && (
            <span ref={labelRef} className="ppd-label">
              Puxe para abrir a gaveta
            </span>
          )}
        </button>

        <div ref={moreRef} className="ppd-more">
          <div ref={innerRef} className="ppd-inner">
            <div className="ppd-grid">
              <div className="ppd-brand">
                <p className="ppd-copy">&copy; {new Date().getFullYear()} Capoeira Angola</p>
                <p className="ppd-tag">{tagline}</p>
              </div>
              {COLUMNS.map((col) => (
                <nav key={col.title} className="ppd-col" aria-label={col.title}>
                  <h3>{col.title}</h3>
                  <ul>
                    {col.links.map((l) => (
                      <li key={l.id}>
                        <Link href={l.path}>{l.label}</Link>
                      </li>
                    ))}
                  </ul>
                </nav>
              ))}
            </div>

            {/* the name, drawn by hand: heavy capitals scratched by a dry brush, standing on a ground line */}
            <svg ref={wordRef} className="ppd-word" viewBox="0 0 1000 215" role="img" aria-label="Capoeira">
              <defs>
                <filter id={rough} x="-3%" y="-8%" width="106%" height="116%">
                  <feTurbulence type="fractalNoise" baseFrequency="0.09" numOctaves="3" seed="7" result="n" />
                  <feDisplacementMap in="SourceGraphic" in2="n" scale="5" xChannelSelector="R" yChannelSelector="G" />
                </filter>
                <mask id={scratch} maskUnits="userSpaceOnUse" x="0" y="0" width="1000" height="215">
                  <rect width="1000" height="215" fill="#fff" />
                  {SCRATCHES.map((c, i) => (
                    <path key={i} d={"M" + c.x.toFixed(1) + " " + c.y.toFixed(1) + "l" + c.length.toFixed(1) + " " + c.tilt.toFixed(1)} stroke="#000" strokeWidth={c.width.toFixed(2)} strokeLinecap="round" />
                  ))}
                  {GRAIN.map((g, i) => (
                    <circle key={i} cx={g.x.toFixed(1)} cy={g.y.toFixed(1)} r={g.r.toFixed(2)} fill="#000" />
                  ))}
                </mask>
              </defs>
              <g filter={"url(#" + rough + ")"}>
                <g mask={"url(#" + scratch + ")"}>
                  <text x="24" y="187" fontSize="218" fontWeight="900" textLength="952" lengthAdjust="spacingAndGlyphs" style={{ fill: "var(--ppd-name)", fontFamily: "var(--font-inter), ui-sans-serif, system-ui" }}>
                    CAPOEIRA
                  </text>
                </g>
                <g fill="none" stroke="var(--ppd-name)" strokeWidth="2.6" strokeLinecap="round">
                  <path d={"M6 " + GROUND + "q120 3 240 0t250 -1t250 1t248 0"} strokeWidth="3.4" />
                  {TUFTS.map((x) => (
                    <path key={x} d={"M" + x + " " + GROUND + "l2 -13M" + (x + 5) + " " + GROUND + "l-1 -17M" + (x + 10) + " " + GROUND + "l-3 -10"} />
                  ))}
                  {PEBBLES.map(([x, y, rx, ry]) => (
                    <ellipse key={x} cx={x} cy={y} rx={rx} ry={ry} />
                  ))}
                  <path d="M978 150l10 -9M983 170l13 -4" strokeWidth="3.4" />
                </g>
              </g>
            </svg>
          </div>
        </div>
      </div>

      {/* the cords: above everything, so a throw can leave the drawer and land under the name */}
      <svg ref={layerRef} className="ppd-ropes" style={{ display: "none" }} aria-hidden="true">
        <defs>
          <linearGradient id={gold} gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="120" y2="90" spreadMethod="reflect">
            <stop offset="0" stopColor="#ffe9a3" />
            <stop offset=".5" stopColor="#eab12e" />
            <stop offset="1" stopColor="#b57a10" />
          </linearGradient>
        </defs>
        {FLIGHTS.map((_, i) => (
          <g key={i} ref={(el) => void (ropeRefs.current[i] = el)} style={{ display: "none" }}>
            <path data-trail="" stroke="#ffd978" strokeWidth="3" strokeDasharray="1 11" />
            <path data-part="shadow" stroke="#000" style={{ filter: "blur(4px)" }} />
            <path data-part="outline" stroke="#3b2503" />
            <path data-part="core" stroke="#a8700d" />
            <path data-part="groove" stroke="#5a3a04" />
            <path data-part="strand" stroke={"url(#" + gold + ")"} />
            <path data-part="shade" stroke="#3b2503" opacity=".35" />
            <path data-part="light" stroke="#fff3c4" opacity=".28" />
            <path data-part="shine" stroke="#fffbe6" opacity=".85" />
            {["data-head", "data-tail"].map((end) => (
              <g key={end} {...{ [end]: "" }}>
                <path d="M10 -5q14 -3 22 -9M11 -1q14 0 25 -2M11 3q13 2 23 6M9 7q10 5 17 12" stroke="#eab12e" strokeWidth="3" />
                <rect x="-6" y="-13" width="20" height="26" rx="10" fill={"url(#" + gold + ")"} stroke="#3b2503" strokeWidth="2" />
                <path d="M0 -12q6 12 0 24M6 -12q6 12 0 24" stroke="#5a3a04" strokeWidth="2.4" />
                <path d="M-1 -8q4 4 2 8" stroke="#fffbe6" strokeWidth="2" />
              </g>
            ))}
          </g>
        ))}
      </svg>
    </footer>
  )
}
