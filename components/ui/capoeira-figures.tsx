// Dois capoeiristas gingando, desenhados em código. Vão dentro do <svg> do emblema (centrado em 0,0),
// de pé sobre a bola amarela e dentro do anel vermelho.
// Esqueleto articulado: a pose é resolvida aqui e vira keyframes CSS; o traço de cada peça é fixo.

type Pt = [number, number]

const BALL = 68 // raio externo da bola amarela no SeteQuedasLogo (r = 100)
const SCALE = 0.34
const TILT = 27 // graus a partir do topo do anel
const VIEW = { w: 100, h: 92 }
const GROUND = 91
const CYCLE_S = 2.4
const STEPS = 24

const SKIN = "#fbf3e6"
const INK = "#1b1a19"
const INK_FAR = "#4d4945"
const CORDS = { blue: "#1f56b5", red: "#d3202a" }

const THIGH = 24
const SHIN = 22
const UPPER_ARM = 15
const FOREARM = 14
const SHOULDER = 28 // do quadril ao ombro
const NECK = 33

// #region ginga
const lerp = (a: number, b: number, k: number) => a + (b - a) * k
const smooth = (x: number) => {
  const k = Math.min(1, Math.max(0, x))
  return k * k * (3 - 2 * k)
}
const toDeg = (r: number) => (r * 180) / Math.PI
// ângulo de um osso desenhado para baixo (0,1) que deve apontar para (dx, dy)
const aim = (dx: number, dy: number) => toDeg(Math.atan2(-dx, dy))
// chão curvo: acompanha a borda da bola
const ground = (x: number) => GROUND + (x - VIEW.w / 2) ** 2 / ((2 * BALL) / SCALE)

// Dois ossos de `from` até `to`; side escolhe o lado da dobra. Devolve os ângulos absolutos.
function bend(from: Pt, to: Pt, l1: number, l2: number, side: 1 | -1): Pt {
  const dx = to[0] - from[0]
  const dy = to[1] - from[1]
  const raw = Math.hypot(dx, dy) || 1
  const d = Math.min(raw, l1 + l2 - 0.2)
  const ux = dx / raw
  const uy = dy / raw
  const along = (l1 * l1 - l2 * l2 + d * d) / (2 * d)
  const off = Math.sqrt(Math.max(0, l1 * l1 - along * along)) * side
  const jx = ux * along + uy * off
  const jy = uy * along - ux * off
  return [aim(jx, jy), aim(ux * d - jx, uy * d - jy)]
}

type Joint = [x: number, y: number, angle: number]

// t = 0: perna de perto atrás; t = 0.5: perna de longe atrás; entre elas, base paralela.
function pose(t: number): Record<string, Joint> {
  const c = Math.cos(2 * Math.PI * t)
  const backNear = smooth((c - 0.05) / 0.8)
  const backFar = smooth((-c - 0.05) / 0.8)
  const lunge = backNear + backFar
  const hip: Pt = [lerp(52, 50, lunge), lerp(GROUND - 38, GROUND - 30, lunge)]
  const lean = lerp(34, 50, lunge)

  const leg = (back: number, other: number, base: number, front: number) => {
    const x = lerp(lerp(base, front, other), 11, back)
    const lift = 4 * back * (1 - back) * 5
    const ankle: Pt = [x, ground(x) - 4.5 - lift - back * 1.5]
    const [thigh, shin] = bend(hip, ankle, THIGH, SHIN, 1)
    return { thigh, shin, foot: back * 16 + lift * 2 }
  }
  const near = leg(backNear, backFar, 42, 66)
  const far = leg(backFar, backNear, 64, 70)

  const rad = (lean * Math.PI) / 180
  const up = (d: number): Pt => [hip[0] + Math.sin(rad) * d, hip[1] - Math.cos(rad) * d]
  const shoulder = up(SHOULDER)
  const neck = up(NECK)
  // o braço do lado da perna de trás protege o rosto; o outro abre para trás
  const arm = (guard: number) => {
    const hand: Pt = [
      lerp(shoulder[0] - 17, neck[0] + 17, guard) + 4 * guard * (1 - guard) * 9,
      lerp(shoulder[1] + 11, neck[1] - 3, guard) + 4 * guard * (1 - guard) * 2,
    ]
    return bend(shoulder, hand, UPPER_ARM, FOREARM, -1)
  }
  const armNear = arm(smooth((1 + c) / 2))
  const armFar = arm(smooth((1 - c) / 2))

  return {
    root: [hip[0], hip[1], 0],
    torso: [0, 0, lean],
    head: [0, -NECK, -lean * 0.75],
    thighN: [0, 0, near.thigh],
    shinN: [0, THIGH, near.shin - near.thigh],
    footN: [0, SHIN, near.foot - near.shin],
    thighF: [0, 0, far.thigh],
    shinF: [0, THIGH, far.shin - far.thigh],
    footF: [0, SHIN, far.foot - far.shin],
    armN: [0, -SHOULDER, armNear[0] - lean],
    foreN: [0, UPPER_ARM, armNear[1] - armNear[0]],
    armF: [0, -SHOULDER, armFar[0] - lean],
    foreF: [0, UPPER_ARM, armFar[1] - armFar[0]],
    cord: [3, -1, -8 + 20 * Math.sin(4 * Math.PI * t - 0.9)],
  }
}

const REST = pose(0)

const CSS = (() => {
  const frames = Array.from({ length: STEPS + 1 }, (_, i) => pose(i / STEPS))
  // ângulos contínuos: sem isso um salto de 180 para -180 viraria uma volta inteira
  for (let i = 1; i <= STEPS; i++)
    for (const key in frames[i]) {
      const delta = frames[i][key][2] - frames[i - 1][key][2]
      frames[i][key][2] -= Math.round(delta / 360) * 360
    }
  const keyframes = Object.keys(REST).map((key) => {
    const stops = frames.map((f, i) => {
      const [x, y, a] = f[key]
      return `${((i / STEPS) * 100).toFixed(2)}%{transform:translate(${x.toFixed(2)}px,${y.toFixed(2)}px) rotate(${a.toFixed(2)}deg)}`
    })
    return `@keyframes cap-${key}{${stops.join("")}}.cap-${key}{animation-name:cap-${key}}`
  })
  return `.cap-joint{transform-origin:0 0;animation-duration:${CYCLE_S}s;animation-timing-function:linear;animation-iteration-count:infinite;animation-delay:var(--cap-delay,0s)}
${keyframes.join("\n")}
@media (prefers-reduced-motion:reduce){.cap-joint{animation:none}}`
})()
// #endregion

// #region traço
const hash = (n: number) => {
  const s = Math.sin(n * 12.9898 + 78.233) * 43758.5453
  return s - Math.floor(s)
}

// Ruído contínuo: o traço engrossa e desvia aos poucos, sem serrilhar.
const drift = (n: number) => {
  const i = Math.floor(n)
  return lerp(hash(i), hash(i + 1), smooth(n - i))
}

// Curva suave (Catmull-Rom) pelos pontos dados.
function curve(pts: Pt[], per = 6): Pt[] {
  const out: Pt[] = []
  for (let i = 0; i < pts.length - 1; i++) {
    const p = [pts[Math.max(0, i - 1)], pts[i], pts[i + 1], pts[Math.min(pts.length - 1, i + 2)]]
    for (let j = 0; j < per; j++) {
      const t = j / per
      const at = (k: 0 | 1) =>
        0.5 *
        (2 * p[1][k] +
          (p[2][k] - p[0][k]) * t +
          (2 * p[0][k] - 5 * p[1][k] + 4 * p[2][k] - p[3][k]) * t * t +
          (3 * p[1][k] - p[0][k] - 3 * p[2][k] + p[3][k]) * t * t * t)
      out.push([at(0), at(1)])
    }
  }
  out.push(pts[pts.length - 1])
  return out
}

const poly = (pts: Pt[]) => "M" + pts.map((p) => p[0].toFixed(1) + " " + p[1].toFixed(1)).join("L") + "Z"

// Traço de lápis: contorno preenchido, com espessura e desvio irregulares e pontas afinadas.
function pencil(pts: Pt[], width: number, seed: number, wobble = 0.7) {
  const line = curve(pts)
  const n = line.length - 1
  const left: Pt[] = []
  const right: Pt[] = []
  line.forEach(([x, y], i) => {
    const a = line[Math.max(0, i - 1)]
    const b = line[Math.min(n, i + 1)]
    const len = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1
    const nx = -(b[1] - a[1]) / len
    const ny = (b[0] - a[0]) / len
    const k = i / n
    const taper = 0.35 + 0.65 * Math.min(1, Math.sin(Math.PI * k) * 2.2)
    const half = (width / 2) * taper * (0.55 + 0.9 * drift(seed * 5 + i * 0.35))
    const off = (drift(seed * 3 + 500 + i * 0.3) - 0.5) * 2 * wobble
    left.push([x + nx * (off + half), y + ny * (off + half)])
    right.unshift([x + nx * (off - half), y + ny * (off - half)])
  })
  return poly([...left, ...right])
}

// Peça do corpo: massa clara + linhas de contorno, abertas nas juntas.
function Piece({ mass, lines, ink, seed }: { mass: Pt[]; lines: Pt[][]; ink: string; seed: number }) {
  return (
    <>
      <path d={poly(curve([...mass, mass[0]]))} fill={SKIN} />
      {lines.map((pts, i) => (
        <g key={i} fill={ink}>
          <path d={pencil(pts, 2.3, seed + i * 9)} />
          <path d={pencil(pts.map(([x, y]): Pt => [x + 0.9, y - 0.7]), 1.1, seed + i * 9 + 4, 0.9)} opacity={0.5} />
        </g>
      ))}
    </>
  )
}

const THIGH_FRONT: Pt[] = [[7, -1], [8, 8], [7.2, 17], [6.4, THIGH + 1]]
const THIGH_BACK: Pt[] = [[-7.5, 1], [-7.6, 9], [-6, 18], [-5.4, THIGH - 1]]
// calça larga, abrindo na barra
const SHIN_LINE: Pt[] = [[5, -4], [6.8, 1], [6.4, 9], [8.4, 19], [2, 21.4], [-7.6, 19.4], [-6, 9], [-5.4, 1]]
const FOOT_LINE: Pt[] = [[-3.6, -2], [-4.4, 3.4], [2, 4.4], [10.5, 4.2], [10, 1.6], [4.4, -2]]
const CHEST: Pt[] = [[6.6, 0], [7, -9], [9, -19], [7.4, -27], [3.6, -31]]
const BACK: Pt[] = [[-7, 1], [-6.2, -9], [-8.6, -19], [-7.4, -28], [-3, -33]]
const HEAD: Pt[] = [[-3, 1], [-6.2, -6], [-5.4, -14], [1, -18], [8, -14.6], [9, -7.6], [6, -2], [2.4, 0]]
const ARM_FRONT: Pt[] = [[4.4, -1], [4.4, 6], [3.4, UPPER_ARM]]
const ARM_BACK: Pt[] = [[-4.4, -2], [-4.6, 6], [-3.6, UPPER_ARM + 1]]
const FOREARM_LINE: Pt[] = [[3.4, 0], [3.4, 7], [2.8, 11], [4.4, 14], [2, 18], [-2.8, 17.4], [-3.6, 13], [-2.8, 9], [-3.8, 0], [-1, -3.4]]
// #endregion

function Joint({ name, children }: { name: string; children: React.ReactNode }) {
  const [x, y, a] = REST[name]
  return (
    <g className={"cap-joint cap-" + name} transform={`translate(${x.toFixed(2)} ${y.toFixed(2)}) rotate(${a.toFixed(2)})`}>
      {children}
    </g>
  )
}

function Leg({ side, ink, seed }: { side: "N" | "F"; ink: string; seed: number }) {
  return (
    <Joint name={"thigh" + side}>
      <Piece mass={[...THIGH_FRONT, [0, THIGH + 5], ...THIGH_BACK.toReversed(), [0, -6]]} lines={[THIGH_FRONT, THIGH_BACK]} ink={ink} seed={seed} />
      <Joint name={"shin" + side}>
        <Joint name={"foot" + side}>
          <Piece mass={FOOT_LINE} lines={[FOOT_LINE]} ink={ink} seed={seed + 21} />
        </Joint>
        <Piece mass={SHIN_LINE} lines={[SHIN_LINE]} ink={ink} seed={seed + 33} />
      </Joint>
    </Joint>
  )
}

function Arm({ side, ink, seed }: { side: "N" | "F"; ink: string; seed: number }) {
  return (
    <Joint name={"arm" + side}>
      <Piece mass={[...ARM_FRONT, ...ARM_BACK.toReversed(), [0, -4]]} lines={[ARM_FRONT, ARM_BACK]} ink={ink} seed={seed} />
      <Joint name={"fore" + side}>
        <Piece mass={FOREARM_LINE} lines={[FOREARM_LINE]} ink={ink} seed={seed + 15} />
      </Joint>
    </Joint>
  )
}

const WAIST: Pt[] = [[-7.6, -1.6], [0, 0.6], [7.4, -2.4]]
const TAILS: Pt[][] = [
  [[0, 0], [3, 9], [1.5, 18], [4, 27]],
  [[0, 0], [-2, 8], [-5, 15], [-5, 23]],
]

function Cord({ color, lines, seed }: { color: string; lines: Pt[][]; seed: number }) {
  // o contorno escuro separa a corda vermelha do anel vermelho
  return (
    <>
      {lines.map((pts, i) => <path key={"o" + i} d={pencil(pts, 4.8, seed + i, 0.2)} fill={INK} />)}
      {lines.map((pts, i) => <path key={i} d={pencil(pts, 3, seed + i, 0.2)} fill={color} />)}
    </>
  )
}

function Figure({ cord, dir, seed }: { cord: string; dir: 1 | -1; seed: number }) {
  return (
    <g
      transform={`rotate(${-dir * TILT}) scale(${dir} 1)`}
      style={{ "--cap-delay": dir === 1 ? "0s" : -CYCLE_S / 2 + "s" } as React.CSSProperties}
    >
      <svg
        x={(-VIEW.w / 2) * SCALE}
        y={-BALL - GROUND * SCALE}
        width={VIEW.w * SCALE}
        height={VIEW.h * SCALE}
        viewBox={`0 0 ${VIEW.w} ${VIEW.h}`}
        overflow="visible"
      >
        <Joint name="root">
          <Joint name="torso">
            <Arm side="F" ink={INK_FAR} seed={seed + 50} />
          </Joint>
          <Leg side="F" ink={INK_FAR} seed={seed + 100} />
          <Joint name="torso">
            <Piece mass={[...CHEST, ...BACK.toReversed(), [0, 5]]} lines={[CHEST, BACK]} ink={INK} seed={seed + 150} />
            <Joint name="head">
              <Piece mass={HEAD} lines={[HEAD]} ink={INK} seed={seed + 170} />
            </Joint>
          </Joint>
          <Leg side="N" ink={INK} seed={seed + 200} />
          <Joint name="torso">
            <Cord color={cord} lines={[WAIST]} seed={seed + 250} />
          </Joint>
          <Joint name="cord">
            <Cord color={cord} lines={TAILS} seed={seed + 260} />
          </Joint>
          <Joint name="torso">
            <Arm side="N" ink={INK} seed={seed + 300} />
          </Joint>
        </Joint>
      </svg>
    </g>
  )
}

export function CapoeiraFigures({ r }: { r: number }) {
  return (
    <g transform={"scale(" + r / 100 + ")"}>
      <style>{CSS}</style>
      <Figure cord={CORDS.blue} dir={1} seed={3} />
      <Figure cord={CORDS.red} dir={-1} seed={11} />
    </g>
  )
}
