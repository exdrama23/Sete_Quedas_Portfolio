/* Quadro da animação em SVG 1920x1080. Tudo aqui é função pura do número do frame:
   sem relógio, sem transições CSS. Camadas: L0 fundo, L1 arquitetura, L2 personagens,
   L3 arcos e tipografia, L4 flash/impact. */

import { Fighter } from "@/components/ui/capoeira-rig"
import type { Joint, Point } from "@/lib/capoeira-poses"
import {
  actorState,
  AXE,
  BLACK,
  IMPACT,
  PAPER,
  sceneAt,
  worldJoint,
  type ActorState,
  type Flash,
  type Scene,
} from "@/lib/capoeira-timeline"

const RAD = Math.PI / 180
const at = (cx: number, cy: number, r: number, deg: number): Point => [
  cx + Math.cos(deg * RAD) * r,
  cy + Math.sin(deg * RAD) * r,
]

/** arco horário de `from` até `to` (graus) */
function arc(cx: number, cy: number, r: number, from: number, to: number) {
  const [x0, y0] = at(cx, cy, r, from)
  const [x1, y1] = at(cx, cy, r, to)
  return `M${x0} ${y0}A${r} ${r} 0 ${to - from > 180 ? 1 : 0} 1 ${x1} ${y1}`
}

function Arc({ d, color, width }: { d: string; color: string; width: number }) {
  return <path d={d} fill="none" stroke={color} strokeWidth={width} />
}

const line = (a: Point, b: Point) => `M${a[0]} ${a[1]}L${b[0]} ${b[1]}`
const path = (points: Point[]) => `M${points.map((p) => `${p[0].toFixed(1)} ${p[1].toFixed(1)}`).join("L")}`

/** trajetória real de uma junta nos frames anteriores da mesma cena */
function trail(s: Scene, frame: number, index: number, joint: Joint, back: number): Point[] {
  const t = s.tracks?.[index]
  if (!t) return []
  const points: Point[] = []
  // amostras intermediárias só desenham a curva; o personagem continua no frame inteiro
  for (let f = Math.max(s.start, frame - back); f <= frame; f += 0.2) {
    points.push(worldJoint(actorState(t, f, s.ease), joint))
  }
  return points
}

/* ------------------------------------------------------------- L1: cenário */

function Architecture({ scene, frame, ink }: { scene: Scene; frame: number; ink: string }) {
  // SC35: a arquitetura some por cortes
  const level = scene.id === "SC35" ? 3 - Math.floor((frame - scene.start) / 6) : 3
  return (
    <g stroke={ink} strokeWidth="6" fill="none">
      {level > 0 && <path d="M-600 985H2520" />}
      {level > 1 && (
        <path d="M-600 760L260 985M2520 700L1640 985M260 985L-300 1500M1640 985L2200 1500" />
      )}
      {level > 2 && (
        <>
          <path d="M1480 -300L1760 640M250 -300L60 700" strokeWidth="4" />
          <path d="M-600 1010L520 985L-600 1180ZM2520 940L1500 1040L2520 1090Z" fill={ink} stroke="none" />
          <path d="M-600 -300H60L-600 520Z" fill={ink} stroke="none" />
        </>
      )}
    </g>
  )
}

/* ------------------------------------------------------ cenas instrumentais */

function Berimbau({ frame }: { frame: number }) {
  // vibração da corda: 3% de 1920 em F013
  const bend = frame >= 13 && frame <= 18 ? 58 : frame >= 19 && frame <= 21 ? -30 : 0
  return (
    <g>
      <path d="M1180 -200Q1620 330 1330 760" fill="none" stroke={AXE} strokeWidth="96" />
      <path d="M1145 -200Q1565 330 1300 750" fill="none" stroke={PAPER} strokeWidth="6" />
      <g transform="rotate(8 960 900)">
        <path d={`M960 -300Q${960 + bend * 2} 450 960 1200`} fill="none" stroke={PAPER} strokeWidth="7" />
      </g>
      {/* cabaça */}
      <ellipse cx="1040" cy="1010" rx="250" ry="210" fill={BLACK} stroke={AXE} strokeWidth="34" />
      {/* mão com a baqueta */}
      <path d="M300 860L900 620" stroke={AXE} strokeWidth="26" strokeLinecap="round" />
      <path
        d="M-400 900L250 790Q330 740 400 760L500 790Q540 830 480 840L420 835Q500 880 440 900L360 890Q420 940 360 950L280 930Q200 960 -400 1250Z"
        fill={BLACK}
        stroke={PAPER}
        strokeWidth="6"
      />
      {/* caxixi no canto */}
      <path d="M1650 850Q1570 960 1640 990H1800Q1850 940 1760 850Q1720 800 1700 800Q1660 800 1650 850Z" fill={AXE} />
    </g>
  )
}

function Caxixi({ frame }: { frame: number }) {
  // dois impulsos: F037-040 e F041-048
  const dy = frame >= 37 && frame <= 40 ? -70 : frame >= 41 && frame <= 44 ? 45 : 0
  const beat = frame >= 37
  return (
    <g>
      <g transform={`translate(0 ${dy})`}>
        <path d="M-600 1600L330 800Q480 620 660 420L760 260Q850 130 1010 180L1130 240Q1190 300 1120 340L1050 330Q1130 400 1060 440L970 420Q1010 500 930 520L850 490Q760 640 620 860L100 1600Z" fill={BLACK} />
        {/* cesto trançado */}
        <path d="M1010 300Q1070 140 1150 310" fill="none" stroke={BLACK} strokeWidth="36" />
        <path d="M1040 300H1170Q1350 620 1330 730Q1200 830 930 740Q890 660 1040 300Z" fill={AXE} stroke={BLACK} strokeWidth="14" />
        <g stroke={BLACK} strokeWidth="10" fill="none">
          <path d="M1010 420Q1130 470 1230 420M975 520Q1120 590 1280 520M945 620Q1120 710 1320 620" />
          <path d="M1070 320L990 750M1100 320L1090 780M1130 320L1200 785M1155 320L1290 750" />
        </g>
        <path d="M930 740Q1130 830 1330 730L1320 790Q1130 880 940 800Z" fill={BLACK} />
      </g>
      {beat && (
        <g stroke={AXE} strokeWidth="18" strokeLinecap="round">
          <path d="M1440 400l52 -30M1450 520l60 -4" />
        </g>
      )}
    </g>
  )
}

/* ---------------------------------------------------------- arcos e efeitos */

function Effects({ scene, frame, actors }: { scene: Scene; frame: number; actors: ActorState[] }) {
  const t = (frame - scene.start) / (scene.end - scene.start)
  const [a, b] = actors
  switch (scene.id) {
    case "SC04":
      return (
        <>
          <path d="M-600 886H2520" stroke={BLACK} strokeWidth="14" />
          <path d={line(worldJoint(a, "footB"), [1500, 900])} stroke={IMPACT} strokeWidth="6" />
        </>
      )
    case "SC06":
      return (
        <path
          d="M-600 1080L700 700M200 1400L840 700M960 1400V700M1720 1400L1080 700M2520 1080L1220 700M-200 780H2120"
          stroke={BLACK}
          strokeWidth="2"
          fill="none"
        />
      )
    case "SC09":
      return <path d="M-600 864H2520" stroke={AXE} strokeWidth="18" />
    case "SC11": {
      return <path d={line(worldJoint(a, "hip"), worldJoint(b, "hip"))} stroke={IMPACT} strokeWidth="5" />
    }
    case "SC15":
      return <Arc d={arc(960, 680, 390, 190, 190 + 50 + Math.floor(t * 2) * 70)} color={IMPACT} width={26} />
    case "SC16":
      return (
        <ellipse cx="960" cy="890" rx="430" ry="90" fill="none" stroke={IMPACT} strokeWidth="8" strokeDasharray="90 40" />
      )
    case "SC17": {
      const sweep = trail(scene, frame, 0, "footF", 14)
      const hip = a ? worldJoint(a, "hip") : ([960, 600] as Point)
      const smear = frame === 321 || frame === 325 ? trail(scene, frame, 0, "footF", 4) : []
      return (
        <>
          <Arc d={arc(hip[0], hip[1], 470, 200, 330)} color={IMPACT} width={6} />
          {sweep.length > 1 && (
            <>
              <path d={path(sweep)} fill="none" stroke={IMPACT} strokeWidth="14" />
              <path d={path(sweep.slice(-9))} fill="none" stroke={IMPACT} strokeWidth="28" />
              <path d={path(sweep.slice(-5))} fill="none" stroke={IMPACT} strokeWidth="46" />
            </>
          )}
          {smear.length > 1 && <path d={`${path([hip, ...smear])}Z`} fill={IMPACT} />}
        </>
      )
    }
    case "SC19":
      return <Arc d={arc(820, 900, 620, 215, 215 + 40 + Math.floor(t * 2) * 80)} color={IMPACT} width={40} />
    case "SC20":
      return (
        <>
          <Arc d={arc(800, 640, 430, 150, 390)} color={AXE} width={60} />
          <path d="M120 892H1300L520 990Z" fill={BLACK} />
        </>
      )
    case "SC22": {
      const feet = [trail(scene, frame, 0, "footB", 24), trail(scene, frame, 0, "footF", 24)]
      return (
        <g stroke={AXE} strokeWidth="14" fill="none">
          {feet.map((p, i) => p.length > 1 && <path key={i} d={path(p)} />)}
        </g>
      )
    }
    case "SC24":
      return (
        <>
          <path d="M140 1100L560 120M1780 1100L1360 120M90 900L380 60" stroke={AXE} strokeWidth="18" />
          {/* sombra em X */}
          <path d="M520 945L1060 1030M1060 945L520 1030" stroke={BLACK} strokeWidth="16" />
          {frame >= 476 && a && (
            <path d={`${path([worldJoint(a, "hip"), ...trail(scene, frame, 0, "footB", 4)])}Z`} fill={BLACK} />
          )}
        </>
      )
    case "SC26":
      return (
        <g fill="none" stroke={IMPACT} strokeWidth="14">
          <ellipse cx="1180" cy="920" rx="300" ry="62" strokeDasharray="420 190" />
          {t >= 0.5 && <ellipse cx="1180" cy="920" rx="420" ry="100" strokeDasharray="600 320" />}
        </g>
      )
    case "SC27":
      return <Arc d={arc(1140, 560, 520, 20, 20 + 60 + t * 100)} color={AXE} width={34} />
    case "SC28":
    case "SC30":
    case "SC32": {
      // arco de ~180 graus em três segmentos (10 / 6 / 3 px, ampliados para leitura)
      const [cx, cy] = scene.id === "SC28" ? [1130, 580] : [1260, 520]
      return (
        <g>
          <Arc d={arc(cx, cy, 520, 185, 240)} color={IMPACT} width={44} />
          <Arc d={arc(cx, cy, 520, 248, 300)} color={IMPACT} width={24} />
          <Arc d={arc(cx, cy, 520, 308, 360)} color={IMPACT} width={12} />
        </g>
      )
    }
    case "SC33": {
      const left = 3 - Math.floor(t * 4)
      return (
        <g>
          {left > 0 && <Arc d={arc(1270, 580, 420, 185, 240)} color={IMPACT} width={30} />}
          {left > 1 && <Arc d={arc(1270, 580, 420, 248, 300)} color={IMPACT} width={18} />}
          {left > 2 && <Arc d={arc(1270, 580, 420, 308, 360)} color={IMPACT} width={10} />}
        </g>
      )
    }
    default:
      return null
  }
}

/** arcos que ficam atrás dos personagens */
function Backdrop({ scene, frame }: { scene: Scene; frame: number }) {
  const t = (frame - scene.start) / (scene.end - scene.start)
  switch (scene.id) {
    case "SC07": {
      const parts = 1 + Math.floor(t * 2.99)
      return (
        <g>
          {[[-60, 40], [60, 160], [180, 250]].slice(0, parts).map(([from, to]) => (
            <Arc key={from} d={arc(960, 620, 420, from + 30, to + 30)} color={AXE} width={70} />
          ))}
          <Arc d={arc(960, 620, 500, 150, 250)} color={BLACK} width={9} />
          <Arc d={arc(960, 620, 500, -40, 60)} color={BLACK} width={9} />
        </g>
      )
    }
    case "SC08":
      return (
        <g>
          <Arc d={arc(720, 560, 430, 100, 300)} color={AXE} width={80} />
          {/* alternância de sombra */}
          <path d={frame % 24 < 12 ? "M250 1000H980L520 1070Z" : "M960 1000H1690L1420 1070Z"} fill={BLACK} />
        </g>
      )
    case "SC14": {
      const turn = t * 140
      return (
        <g>
          <Arc d={arc(960, 660, 470, 180 + turn, 340 + turn)} color={AXE} width={54} />
          <Arc d={arc(960, 660, 470, -turn, 160 - turn)} color={BLACK} width={16} />
        </g>
      )
    }
    case "SC34":
      return <circle cx="960" cy="700" r="380" fill="none" stroke={AXE} strokeWidth="14" />
    case "SC35":
      return <circle cx="960" cy="760" r="270" fill="none" stroke={AXE} strokeWidth="10" />
    default:
      return null
  }
}

const RAYS = Array.from({ length: 28 }, (_, i) => {
  const deg = (i * 360) / 28 + (i % 3) * 4
  const inner = 170 + (i % 4) * 60
  return `${path([at(800, 460, inner, deg), at(800, 460, 1900, deg - 2.4), at(800, 460, 1900, deg + 2.4)])}Z`
}).join("")

/* ---------------------------------------------------------------- tipografia */

function FlashWord({ flash, visibleWidth }: { flash: Flash; visibleWidth: number }) {
  const width = visibleWidth * flash.width
  const size = Math.min(flash.font === "bebas" ? 720 : 620, width / (flash.word.length * (flash.font === "bebas" ? 0.44 : 0.64)))
  const baseline = 540 + size * 0.35
  return (
    <g fill={flash.color}>
      <text
        x="960"
        y={baseline}
        textAnchor="middle"
        textLength={width}
        lengthAdjust="spacingAndGlyphs"
        fontSize={size}
        fontWeight={flash.font === "bebas" ? 400 : 900}
        style={{ fontFamily: flash.font === "bebas" ? "var(--font-bebas)" : "var(--font-bodoni)" }}
      >
        {flash.word}
      </text>
      {flash.underline && <rect x={960 - width * 0.46} y={baseline + size * 0.1} width={width * 0.92} height="12" />}
    </g>
  )
}

/* ------------------------------------------------------------------- quadro */

/** fundo e cor das silhuetas do frame (também pintam as margens do letterbox) */
export function colorsAt(frame: number): { bg: string; ink: string } {
  if (frame === 602) return { bg: BLACK, ink: PAPER }
  const { bg } = sceneAt(frame)
  return { bg, ink: bg === BLACK ? PAPER : BLACK }
}

function cameraTransform(scene: Scene, frame: number) {
  const t = (frame - scene.start) / (scene.end - scene.start)
  let zoom = 1
  let dx = 0
  let dy = 0
  if (scene.id === "SC30" && frame >= 589 && frame <= 596) {
    dx = frame % 2 ? 2 : -2
    dy = frame % 2 ? -2 : 2
  }
  if (scene.id === "SC32" && frame >= 613) zoom = 0.98
  if (scene.id === "SC33") zoom = 1 - 0.12 * Math.min(1, t * 1.25)
  if (scene.id === "SC35") zoom = 1 - 0.08 * (t < 0.5 ? 0 : 1)
  // SC24: vista zenital (espelhada) até o corte lateral em F473
  const tilt = scene.id === "SC24" && frame >= 473 ? 15 : 0
  return `translate(${960 + dx} ${540 + dy}) rotate(${scene.camera + tilt}) scale(${zoom}) translate(-960 -540)`
}

export function Stage({ frame, visibleWidth = 1920 }: { frame: number; visibleWidth?: number }) {
  const scene = sceneAt(frame)
  const { bg, ink } = colorsAt(frame)
  const actors = (scene.tracks ?? []).map((t) => actorState(t, frame, scene.ease))
  // eco de silhueta em um único frame (SC12) e rastro de três posições no rolê (SC21)
  const echoes =
    scene.id === "SC12" && frame === 217
      ? [6]
      : scene.id === "SC21"
        ? [9, 6, 3].filter((back) => frame - back >= scene.start)
        : []

  return (
    <>
      <rect x="-4000" y="-4000" width="10000" height="10000" fill={bg} />
      {scene.flash ? (
        <FlashWord flash={scene.flash} visibleWidth={visibleWidth} />
      ) : scene.id === "SC37" ? null : (
        <g transform={cameraTransform(scene, frame)}>
          {scene.id === "SC01" && <Berimbau frame={frame} />}
          {scene.id === "SC02" && <Caxixi frame={frame} />}
          {scene.tracks && scene.id !== "SC31" && scene.id !== "SC32" && (
            <Architecture scene={scene} frame={frame} ink={ink} />
          )}
          {frame === 603 && <path d={RAYS} fill={IMPACT} />}
          <Backdrop scene={scene} frame={frame} />
          <Effects scene={scene} frame={frame} actors={actors} />
          {echoes.map((back) => (
            <g key={back}>
              {scene.tracks?.map((t) => (
                <Fighter
                  key={t.id}
                  actor={actorState(t, frame - back, scene.ease)}
                  color={back > 6 ? AXE : IMPACT}
                  edge={bg}
                />
              ))}
            </g>
          ))}
          {actors.map((actor) => (
            <Fighter key={actor.id} actor={actor} color={ink} edge={bg} />
          ))}
        </g>
      )}
    </>
  )
}
