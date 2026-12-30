/* Esqueleto 2D das silhuetas. Ângulos absolutos em graus (0 = direita, 90 = baixo),
   no espaço local do personagem, com o quadril na origem e a frente em +x.
   As poses são descritas por alvos (mão, pé) e convertidas em ângulos articulares,
   para que os comprimentos dos segmentos nunca mudem entre uma pose e outra. */

export const BONE = {
  torso: 215,
  neck: 92,
  upperArm: 138,
  forearm: 132,
  thigh: 232,
  shin: 228,
}

export type Point = [number, number]

export interface Pose {
  torso: number
  head: number
  armF: [number, number]
  armB: [number, number]
  /** coxa, canela, pé */
  legF: [number, number, number]
  legB: [number, number, number]
  /** escorço das pernas (projeção de giros no plano horizontal) */
  kF: number
  kB: number
}

export type Joint = "hip" | "chest" | "head" | "handF" | "handB" | "footF" | "footB"

const RAD = Math.PI / 180
const angle = (from: Point, to: Point) => Math.atan2(to[1] - from[1], to[0] - from[0]) / RAD
const polar = (from: Point, deg: number, length: number): Point => [
  from[0] + Math.cos(deg * RAD) * length,
  from[1] + Math.sin(deg * RAD) * length,
]

/** IK de dois ossos: devolve [ângulo do 1º, ângulo do 2º]; `hint` escolhe o lado da dobra. */
function ik(root: Point, target: Point, hint: Point, a: number, b: number): [number, number] {
  const raw = Math.hypot(target[0] - root[0], target[1] - root[1])
  const d = Math.min(a + b - 0.5, Math.max(Math.abs(a - b) + 0.5, raw))
  const base = angle(root, target)
  const bend = Math.acos(Math.min(1, Math.max(-1, (a * a + d * d - b * b) / (2 * a * d)))) / RAD
  const [m1, m2] = [polar(root, base + bend, a), polar(root, base - bend, a)]
  const dist = (p: Point) => Math.hypot(p[0] - hint[0], p[1] - hint[1])
  const mid = dist(m1) <= dist(m2) ? m1 : m2
  return [angle(root, mid), angle(mid, polar(root, base, d))]
}

interface Targets {
  chest: Point
  head: Point
  /** [alvo, cotovelo aproximado] */
  armF: [Point, Point]
  armB: [Point, Point]
  /** [alvo, joelho aproximado, ângulo do pé] */
  legF: [Point, Point, number]
  legB: [Point, Point, number]
  kF?: number
  kB?: number
}

function pose(t: Targets): Pose {
  const torso = angle([0, 0], t.chest)
  const chest = polar([0, 0], torso, BONE.torso)
  const arm = ([target, hint]: [Point, Point]) =>
    ik(chest, target, hint, BONE.upperArm, BONE.forearm)
  const leg = ([target, hint, foot]: [Point, Point, number], k: number): [number, number, number] => [
    ...ik([0, 0], target, hint, BONE.thigh * k, BONE.shin * k),
    foot,
  ]
  const kF = t.kF ?? 1
  const kB = t.kB ?? 1
  return {
    torso,
    head: angle(chest, t.head),
    armF: arm(t.armF),
    armB: arm(t.armB),
    legF: leg(t.legF, kF),
    legB: leg(t.legB, kB),
    kF,
    kB,
  }
}

/* ------------------------------------------------------------------ poses */

export const POSES = {
  /* KF02: quadril (730,590), ombro (760,360), cabeça (800,250) */
  ginga: pose({
    chest: [30, -222],
    head: [70, -340],
    armF: [[135, -285], [150, -130]],
    armB: [[-190, -110], [-110, -190]],
    legF: [[225, 340], [240, 90], 0],
    legB: [[-290, 330], [-90, 200], 20],
  }),
  gingaAberta: pose({
    chest: [60, -205],
    head: [110, -315],
    armF: [[250, -150], [170, -70]],
    armB: [[-90, -240], [-150, -130]],
    legF: [[170, 355], [210, 130], 0],
    legB: [[-250, 345], [-60, 190], 15],
  }),
  gingaTroca: pose({
    chest: [40, -210],
    head: [85, -325],
    armF: [[-60, -150], [-20, -40]],
    armB: [[210, -260], [190, -130]],
    legF: [[-200, 340], [20, 200], 15],
    legB: [[200, 345], [220, 110], 0],
  }),
  esquivaTras: pose({
    chest: [-68, -205],
    head: [-60, -325],
    armF: [[80, -270], [60, -120]],
    armB: [[-270, -90], [-180, -160]],
    legF: [[260, 320], [130, 110], 0],
    legB: [[-150, 320], [-190, 120], 10],
  }),
  esquivaGrade: pose({
    chest: [70, -204],
    head: [130, -310],
    armF: [[170, -265], [200, -130]],
    armB: [[-180, -170], [-60, -130]],
    legF: [[210, 300], [260, 90], 0],
    legB: [[-300, 300], [-100, 190], 20],
  }),
  /* KF04: esquiva baixa, triângulo assimétrico */
  esquivaBaixa: pose({
    chest: [160, -145],
    head: [215, -225],
    armF: [[285, 245], [290, 60]],
    armB: [[270, -215], [230, -60]],
    legF: [[300, 250], [240, -20], 0],
    legB: [[-130, 260], [90, 200], 40],
  }),
  /* KF05: negativa, mão de apoio no chão do lado do tronco */
  negativa: pose({
    chest: [125, -175],
    head: [165, -285],
    armF: [[190, 65], [260, -70]],
    armB: [[200, -255], [110, -70]],
    legF: [[-450, 45], [-220, 5], 200],
    legB: [[40, 65], [215, -70], 0],
  }),
  roleBaixo: pose({
    chest: [180, 110],
    head: [255, 100],
    armF: [[260, 300], [280, 200]],
    armB: [[120, 300], [110, 190]],
    legF: [[-250, 270], [-60, 130], 160],
    legB: [[60, 295], [210, 120], 20],
  }),
  roleVolta: pose({
    chest: [-110, -185],
    head: [-120, -300],
    armF: [[-270, 40], [-240, -90]],
    armB: [[70, -240], [0, -90]],
    legF: [[180, 270], [200, 40], 0],
    legB: [[-190, 270], [0, 150], 160],
  }),
  auEntrada: pose({
    chest: [180, 118],
    head: [235, 175],
    armF: [[250, 370], [240, 230]],
    armB: [[240, -40], [250, 80]],
    legF: [[110, 360], [200, 160], 0],
    legB: [[-380, -200], [-200, -90], 200],
  }),
  /* KF06: inversão, pernas abertas ~105 graus */
  au: pose({
    chest: [14, 214],
    head: [34, 310],
    armF: [[105, 460], [110, 340]],
    armB: [[-75, 470], [-70, 340]],
    legF: [[370, -250], [190, -130], -40],
    legB: [[-330, -310], [-165, -155], 215],
  }),
  auSaida: pose({
    chest: [-175, 125],
    head: [-240, 180],
    armF: [[-190, 390], [-240, 260]],
    armB: [[-330, -20], [-260, 70]],
    legF: [[240, 380], [120, 190], 0],
    legB: [[-20, -450], [-20, -220], 250],
  }),
  armadaPrep: pose({
    chest: [20, -214],
    head: [30, -330],
    armF: [[285, -215], [165, -190]],
    armB: [[-250, -225], [-130, -200]],
    legF: [[80, 420], [70, 200], 0],
    legB: [[-200, 390], [-70, 210], 30],
  }),
  armadaEntrada: pose({
    chest: [-10, -215],
    head: [-20, -330],
    armF: [[220, -280], [130, -220]],
    armB: [[-270, -160], [-140, -170]],
    legF: [[330, 190], [160, 110], 10],
    legB: [[-40, 430], [-10, 215], 180],
    kF: 0.95,
  }),
  armadaFrente: pose({
    chest: [-25, -212],
    head: [-60, -325],
    armF: [[210, -250], [120, -180]],
    armB: [[-260, -200], [-140, -200]],
    legF: [[240, -40], [120, -20], -10],
    legB: [[40, 430], [40, 215], 0],
    kF: 0.52,
  }),
  /* KF07: perna estendida no plano horizontal */
  armada: pose({
    chest: [-36, -212],
    head: [-92, -308],
    armF: [[210, -245], [120, -200]],
    armB: [[-270, -260], [-150, -240]],
    legF: [[-455, -70], [-228, -35], 195],
    legB: [[60, 400], [70, 200], 0],
  }),
  armadaSaida: pose({
    chest: [20, -214],
    head: [30, -330],
    armF: [[260, -180], [150, -170]],
    armB: [[-200, -280], [-120, -180]],
    legF: [[-340, 230], [-160, 130], 170],
    legB: [[50, 425], [60, 210], 0],
  }),
  /* meia-lua de compasso */
  compassoApoio: pose({
    chest: [-205, 45],
    head: [-290, 80],
    armF: [[-270, 295], [-280, 180]],
    armB: [[-140, 295], [-100, 170]],
    legF: [[350, 150], [170, 80], 40],
    legB: [[30, 280], [-80, 140], 180],
  }),
  /* KF03 */
  compasso: pose({
    chest: [-208, -52],
    head: [-305, -100],
    armF: [[-268, 205], [-285, 80]],
    armB: [[-170, 190], [-150, 50]],
    legF: [[372, -290], [186, -145], -38],
    legB: [[30, 290], [-80, 140], 180],
  }),
  compassoAlto: pose({
    chest: [-185, 105],
    head: [-265, 130],
    armF: [[-255, 290], [-270, 200]],
    armB: [[-130, 290], [-100, 190]],
    legF: [[10, -460], [5, -230], -80],
    legB: [[30, 290], [-70, 150], 180],
  }),
  compassoFim: pose({
    chest: [190, -100],
    head: [285, -150],
    armF: [[260, 160], [270, 30]],
    armB: [[110, -250], [90, -110]],
    legF: [[-430, -150], [-215, -75], 195],
    legB: [[30, 290], [110, 140], 0],
  }),
}

export type PoseName = keyof typeof POSES

/* --------------------------------------------------- interpolação e juntas */

const lerp = (a: number, b: number, t: number) => a + (b - a) * t
/** ângulo pelo caminho mais curto */
const turn = (a: number, b: number, t: number) => a + (((((b - a) % 360) + 540) % 360) - 180) * t

export function mixPose(a: Pose, b: Pose, t: number): Pose {
  if (t <= 0) return a
  if (t >= 1) return b
  return {
    torso: turn(a.torso, b.torso, t),
    head: turn(a.head, b.head, t),
    armF: [turn(a.armF[0], b.armF[0], t), turn(a.armF[1], b.armF[1], t)],
    armB: [turn(a.armB[0], b.armB[0], t), turn(a.armB[1], b.armB[1], t)],
    legF: [turn(a.legF[0], b.legF[0], t), turn(a.legF[1], b.legF[1], t), turn(a.legF[2], b.legF[2], t)],
    legB: [turn(a.legB[0], b.legB[0], t), turn(a.legB[1], b.legB[1], t), turn(a.legB[2], b.legB[2], t)],
    kF: lerp(a.kF, b.kF, t),
    kB: lerp(a.kB, b.kB, t),
  }
}

/** posição local de cada junta de referência (cinemática direta) */
export function joints(p: Pose): Record<Joint, Point> {
  const chest = polar([0, 0], p.torso, BONE.torso)
  const hand = (a: [number, number]) => polar(polar(chest, a[0], BONE.upperArm), a[1], BONE.forearm)
  const foot = (l: [number, number, number], k: number) =>
    polar(polar([0, 0], l[0], BONE.thigh * k), l[1], BONE.shin * k)
  return {
    hip: [0, 0],
    chest,
    head: polar(chest, p.head, BONE.neck),
    handF: hand(p.armF),
    handB: hand(p.armB),
    footF: foot(p.legF, p.kF),
    footB: foot(p.legB, p.kB),
  }
}
