/* CAPOEIRA // GINGA: fonte única de verdade da animação.
   720 frames a 24 fps; intervalos inclusivos. A rolagem escolhe um frame inteiro
   e tudo o que aparece na tela é função apenas desse número. */

import { joints, mixPose, POSES, type Joint, type Point, type Pose, type PoseName } from "./capoeira-poses"

export const FPS = 24
export const TOTAL_FRAMES = 720
export const SCENE_COUNT = 37
export const STILL_FRAME = 77

export const PAPER = "#F2EFE9"
export const BLACK = "#0B0B0D"
export const IMPACT = "#D61F26"
export const AXE = "#E0A800"

export type Ease = "cut" | "steps2" | "steps3" | "cubic"

export interface Key {
  frame: number
  pose: PoseName
  /** posição do quadril, ou da junta `anchor`, em px de 1920x1080 */
  x: number
  y: number
  anchor?: Joint
}

export interface Track {
  id: "A" | "B"
  scale: number
  flip?: boolean
  keys: Key[]
}

export interface Flash {
  word: string
  font: "bodoni" | "bebas"
  color: string
  /** fração da largura visível */
  width: number
  underline?: boolean
}

export interface Scene {
  id: string
  name: string
  start: number
  end: number
  ease: Ease
  bg: string
  camera: number
  /** rolagem por frame, em svh: maior = pausa de leitura, menor = deslocamento */
  pace: number
  tracks?: Track[]
  flash?: Flash
}

/* ------------------------------------------------------- atalhos de montagem */

const key = (frame: number, pose: PoseName, x: number, y: number, anchor?: Joint): Key => ({
  frame,
  pose,
  x,
  y,
  anchor,
})
const track = (id: "A" | "B", scale: number, keys: Key[], flip = false): Track => ({ id, scale, keys, flip })
const hold = (id: "A" | "B", scale: number, pose: PoseName, x: number, y: number, flip = false) =>
  track(id, scale, [key(1, pose, x, y)], flip)

type Extra = Partial<Pick<Scene, "ease" | "bg" | "camera" | "pace" | "tracks" | "flash">>
const scene = (n: number, name: string, start: number, end: number, extra: Extra = {}): Scene => ({
  id: `SC${String(n).padStart(2, "0")}`,
  name,
  start,
  end,
  ease: "steps2",
  bg: PAPER,
  camera: 0,
  pace: 1,
  ...extra,
})

const flash = (
  n: number,
  start: number,
  bg: string,
  word: string,
  color: string,
  width: number,
  font: Flash["font"] = "bodoni",
  underline = false,
): Scene =>
  scene(n, `Flash ${word}`, start, start + 3, {
    ease: "cut",
    bg,
    pace: 6,
    flash: { word, font, color, width, underline },
  })

/* meia-lua: B apoia as mãos e o pé de apoio; a perna de ataque é a livre */
const SUPPORT = { x: 960, y: 890 }
const compasso = (frame: number, pose: PoseName) => key(frame, pose, SUPPORT.x, SUPPORT.y, "footB")

/* poses compartilhadas entre o impact (SC31) e o freeze (SC32) */
const CONTACT: Track[] = [
  hold("A", 0.82, "esquivaBaixa", 640, 700),
  hold("B", 0.95, "armada", 1270, 520),
]

/* ----------------------------------------------------------------- 37 cenas */

export const SCENES: Scene[] = [
  scene(1, "Berimbau", 1, 24, { bg: BLACK, camera: 4, pace: 1.4 }),
  scene(2, "Caxixi", 25, 48, { camera: -6, pace: 1.2 }),
  flash(3, 49, IMPACT, "GINGA", BLACK, 0.9),
  scene(4, "Pé e linha", 53, 72, {
    ease: "cubic",
    camera: 9,
    tracks: [track("A", 1.9, [key(53, "gingaAberta", 1010, 250), key(68, "gingaAberta", 780, 250)])],
  }),
  flash(5, 73, BLACK, "ESQUIVA", PAPER, 0.82, "bebas"),
  scene(6, "Preparação corporal", 77, 96, {
    camera: -8,
    pace: 1.6,
    tracks: [track("A", 1.25, [key(77, "ginga", 730, 590), key(96, "gingaAberta", 760, 600)])],
  }),
  scene(7, "Roda sem círculo", 97, 120, {
    ease: "steps3",
    camera: 3,
    tracks: [hold("A", 0.7, "ginga", 576, 734), hold("B", 0.7, "gingaAberta", 1344, 734, true)],
  }),
  scene(8, "Primeiro diálogo", 121, 144, {
    camera: 12,
    tracks: [
      track("A", 0.72, [key(121, "ginga", 576, 720), key(133, "gingaTroca", 640, 720), key(144, "ginga", 590, 720)]),
      track("B", 0.72, [key(121, "gingaTroca", 1344, 720), key(133, "ginga", 1290, 720), key(144, "gingaAberta", 1340, 720)], true),
    ],
  }),
  scene(9, "Base", 145, 168, {
    camera: -5,
    tracks: [track("A", 1.8, [key(145, "gingaAberta", 820, 200), key(157, "ginga", 960, 230), key(168, "gingaTroca", 1080, 200)])],
  }),
  flash(10, 169, PAPER, "NEGATIVA", IMPACT, 0.84),
  scene(11, "Distância de ataque", 173, 204, {
    ease: "cubic",
    camera: 15,
    tracks: [
      track("A", 0.72, [key(173, "ginga", 640, 720), key(196, "esquivaTras", 500, 725)]),
      track("B", 0.72, [key(173, "gingaTroca", 1340, 720), key(196, "gingaAberta", 1110, 720)], true),
    ],
  }),
  scene(12, "Ginga alternada", 205, 228, {
    tracks: [
      track("A", 0.72, [key(205, "gingaTroca", 560, 720), key(216, "ginga", 900, 730), key(228, "gingaAberta", 1240, 720)]),
      track("B", 0.72, [key(205, "ginga", 1340, 720), key(216, "gingaTroca", 1000, 710), key(228, "ginga", 660, 720)], true),
    ],
  }),
  flash(13, 229, AXE, "AXÉ", BLACK, 0.85),
  scene(14, "Círculo quebrado", 233, 264, {
    ease: "cubic",
    camera: 18,
    tracks: [
      track("A", 0.62, [key(233, "ginga", 620, 700), key(248, "gingaTroca", 760, 610), key(264, "gingaAberta", 960, 560)]),
      track("B", 0.62, [key(233, "gingaTroca", 1300, 700), key(248, "ginga", 1180, 790), key(264, "gingaTroca", 940, 830)], true),
    ],
  }),
  scene(15, "Preparação da meia-lua", 265, 288, {
    camera: -12,
    pace: 1.2,
    tracks: [
      hold("A", 0.7, "ginga", 440, 720),
      track("B", 0.85, [key(265, "ginga", 1080, 640), key(277, "compassoApoio", 960, 890, "footB")]),
    ],
  }),
  scene(16, "Meia-lua: apoio", 289, 312, {
    camera: 8,
    pace: 1.3,
    tracks: [track("B", 1, [compasso(289, "compassoApoio"), compasso(301, "compasso")])],
  }),
  scene(17, "Meia-lua: trajetória", 313, 336, {
    ease: "cubic",
    camera: -10,
    pace: 1.6,
    tracks: [track("B", 1, [compasso(313, "compasso"), compasso(324, "compassoAlto"), compasso(335, "compassoFim")])],
  }),
  flash(18, 337, IMPACT, "CORTE", BLACK, 0.8),
  scene(19, "Esquiva baixa", 341, 372, {
    camera: 14,
    pace: 1.2,
    tracks: [track("A", 1.05, [key(341, "ginga", 700, 640), key(352, "esquivaBaixa", 670, 690)])],
  }),
  scene(20, "Negativa", 373, 396, {
    camera: -7,
    pace: 1.5,
    tracks: [track("A", 1.1, [key(373, "esquivaBaixa", 720, 700), key(384, "negativa", 680, 815)])],
  }),
  scene(21, "Rolê", 397, 420, {
    ease: "cubic",
    pace: 1.3,
    tracks: [
      track("A", 0.95, [
        key(397, "negativa", 680, 820),
        key(408, "roleBaixo", 960, 620),
        key(419, "roleVolta", 1240, 660),
      ]),
    ],
  }),
  scene(22, "Preparação do aú", 421, 444, {
    camera: 22,
    tracks: [
      track("A", 0.85, [
        key(421, "ginga", 660, 610),
        key(429, "auEntrada", 920, 870, "handF"),
        key(437, "au", 860, 870, "handB"),
      ]),
    ],
  }),
  flash(23, 445, PAPER, "EQUILÍBRIO", BLACK, 0.8, "bebas", true),
  scene(24, "Aú", 449, 480, {
    ease: "cubic",
    camera: -15,
    pace: 1.4,
    tracks: [
      track("A", 1, [
        key(449, "auEntrada", 790, 860, "handB"),
        key(460, "au", 790, 870, "handB"),
        key(472, "au", 790, 870, "handB"),
        key(479, "auSaida", 960, 870, "handF"),
      ]),
    ],
  }),
  scene(25, "Retorno à base", 481, 504, {
    camera: 5,
    tracks: [
      track("A", 0.85, [key(481, "auSaida", 800, 620), key(492, "ginga", 720, 630)]),
      hold("B", 0.75, "ginga", 1400, 690, true),
    ],
  }),
  scene(26, "Preparação da armada", 505, 528, {
    camera: 12,
    pace: 1.2,
    tracks: [track("B", 1, [key(505, "ginga", 1150, 590), key(517, "armadaPrep", 1160, 520)])],
  }),
  scene(27, "Armada: entrada", 529, 552, {
    ease: "cubic",
    camera: -16,
    pace: 1.2,
    tracks: [
      track("B", 1, [
        key(529, "armadaPrep", 1180, 920, "footB"),
        key(540, "armadaEntrada", 1180, 920, "footB"),
        key(551, "armadaFrente", 1180, 920, "footB"),
      ]),
    ],
  }),
  scene(28, "Armada: trajetória", 553, 576, {
    pace: 1.8,
    tracks: [
      track("B", 1, [
        key(553, "armadaFrente", 1180, 920, "footB"),
        key(565, "armada", 1180, 920, "footB"),
        key(576, "armada", 1180, 920, "footB"),
      ]),
    ],
  }),
  flash(29, 577, IMPACT, "QUASE", PAPER, 0.8),
  scene(30, "Quase contato", 581, 600, {
    camera: 24,
    pace: 1.5,
    tracks: [
      track("A", 0.82, [key(581, "ginga", 700, 700), key(590, "esquivaBaixa", 640, 700)]),
      track("B", 0.95, [key(581, "armadaFrente", 1270, 520), key(590, "armada", 1270, 520)]),
    ],
  }),
  scene(31, "Impact", 601, 603, { ease: "cut", pace: 10, tracks: CONTACT }),
  scene(32, "Freeze de tensão", 604, 624, { camera: 18, pace: 2.2, tracks: CONTACT }),
  scene(33, "Separação", 625, 648, {
    ease: "cubic",
    tracks: [
      track("A", 0.75, [key(625, "esquivaBaixa", 620, 710), key(646, "ginga", 520, 700)]),
      track("B", 0.75, [key(625, "armada", 1270, 580), key(636, "armadaSaida", 1320, 640), key(646, "ginga", 1380, 700)], true),
    ],
  }),
  scene(34, "Retorno à ginga", 649, 672, {
    pace: 1.2,
    tracks: [
      track("A", 0.65, [key(649, "ginga", 640, 730), key(661, "gingaTroca", 680, 730), key(672, "ginga", 660, 730)]),
      track("B", 0.65, [key(649, "gingaTroca", 1280, 730), key(661, "ginga", 1240, 730), key(672, "gingaTroca", 1260, 730)], true),
    ],
  }),
  scene(35, "Silhueta final", 673, 696, {
    pace: 1.3,
    tracks: [hold("A", 0.3, "ginga", 800, 790), hold("B", 0.3, "gingaAberta", 1120, 790, true)],
  }),
  flash(36, 697, AXE, "AXÉ", BLACK, 0.7),
  scene(37, "Assinatura", 701, 720, { ease: "cut", bg: BLACK, pace: 4 }),
]

/* ---------------------------------------------------------------- validação */

export function validateTimeline(scenes: Scene[] = SCENES): string[] {
  const errors: string[] = []
  if (scenes.length !== SCENE_COUNT) errors.push(`esperadas ${SCENE_COUNT} cenas, há ${scenes.length}`)
  for (let frame = 1; frame <= TOTAL_FRAMES; frame++) {
    const hits = scenes.filter((s) => frame >= s.start && frame <= s.end)
    if (hits.length !== 1) errors.push(`F${frame}: ${hits.length} cenas`)
  }
  for (const s of scenes) {
    if (s.start < 1 || s.end > TOTAL_FRAMES || s.end < s.start) errors.push(`${s.id}: intervalo inválido`)
  }
  return errors
}

// Falha o build (e o dev) se a timeline tiver lacuna ou sobreposição.
const problems = validateTimeline()
if (problems.length) throw new Error(`Timeline inválida: ${problems.slice(0, 5).join("; ")}`)

export function sceneAt(frame: number): Scene {
  return SCENES.find((s) => frame >= s.start && frame <= s.end) ?? SCENES[0]
}

/* ------------------------------------------------------------ rolagem/frame */

/** STARTS[i] = rolagem (svh) acumulada antes do frame i + 1 */
const STARTS: number[] = []
let travel = 0
for (let frame = 1; frame <= TOTAL_FRAMES; frame++) {
  STARTS.push(travel)
  travel += sceneAt(frame).pace
}
export const SCROLL_SVH = Math.round(travel)

export function frameFromProgress(progress: number): number {
  const at = Math.min(1, Math.max(0, progress)) * travel
  let low = 0
  let high = TOTAL_FRAMES - 1
  while (low < high) {
    const mid = (low + high + 1) >> 1
    if (STARTS[mid] <= at) low = mid
    else high = mid - 1
  }
  return low + 1
}

/** progresso no meio do intervalo de rolagem de um frame */
export function progressForFrame(frame: number): number {
  return (STARTS[frame - 1] + sceneAt(frame).pace / 2) / travel
}

/* --------------------------------------------------------------- personagens */

/** cubic-bezier(0.9, 0, 0.1, 1) */
function snap(x: number): number {
  let low = 0
  let high = 1
  const bez = (t: number, a: number, b: number) => 3 * a * t * (1 - t) ** 2 + 3 * b * t * t * (1 - t) + t ** 3
  for (let i = 0; i < 24; i++) {
    const mid = (low + high) / 2
    if (bez(mid, 0.9, 0.1) < x) low = mid
    else high = mid
  }
  return bez(low, 0, 1)
}

export function eased(t: number, ease: Ease): number {
  const x = Math.min(1, Math.max(0, t))
  if (ease === "cubic") return snap(x)
  // steps(n): n estágios discretos, incluindo início e fim
  const steps = ease === "steps3" ? 3 : ease === "steps2" ? 2 : 1
  return steps === 1 ? (x >= 1 ? 1 : 0) : Math.min(steps - 1, Math.floor(x * steps)) / (steps - 1)
}

export interface ActorState {
  id: "A" | "B"
  pose: Pose
  x: number
  y: number
  scale: number
  flip: boolean
}

function hipFor(k: Key, pose: Pose, scale: number, flip: boolean): Point {
  if (!k.anchor) return [k.x, k.y]
  const [jx, jy] = joints(pose)[k.anchor]
  return [k.x - jx * scale * (flip ? -1 : 1), k.y - jy * scale]
}

export function actorState(t: Track, frame: number, ease: Ease): ActorState {
  const { keys, scale, flip = false } = t
  let i = 0
  while (i < keys.length - 1 && frame >= keys[i + 1].frame) i++
  const from = keys[i]
  const to = keys[i + 1] ?? from
  const span = to.frame - from.frame
  const u = span > 0 ? eased((frame - from.frame) / span, ease) : 0
  const pose = mixPose(POSES[from.pose], POSES[to.pose], u)
  // Com a mesma junta de apoio nas duas chaves, ela não desliza.
  const a = hipFor(from, from.anchor === to.anchor ? pose : POSES[from.pose], scale, flip)
  const b = hipFor(to, from.anchor === to.anchor ? pose : POSES[to.pose], scale, flip)
  return { id: t.id, pose, x: a[0] + (b[0] - a[0]) * u, y: a[1] + (b[1] - a[1]) * u, scale, flip }
}

export function worldJoint(a: ActorState, joint: Joint): Point {
  const [x, y] = joints(a.pose)[joint]
  return [a.x + x * a.scale * (a.flip ? -1 : 1), a.y + y * a.scale]
}
