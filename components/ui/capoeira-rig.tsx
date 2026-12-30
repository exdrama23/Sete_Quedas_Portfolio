/* Silhueta articulada: cada osso é um grupo que gira em torno da própria junta,
   filho do osso anterior (coxa > canela > pé, braço > antebraço > mão). */

import type { ReactNode } from "react"

import { BONE, type Pose } from "@/lib/capoeira-poses"
import type { ActorState } from "@/lib/capoeira-timeline"

/** segmento afilado entre (0,0) e (length,0), com pontas arredondadas */
function limb(length: number, r0: number, r1: number) {
  return `M0 ${-r0}C${length * 0.35} ${-r0 * 1.12} ${length * 0.7} ${-r1} ${length} ${-r1}A${r1} ${r1} 0 0 1 ${length} ${r1}C${length * 0.7} ${r1} ${length * 0.35} ${r0 * 1.12} 0 ${r0}A${r0} ${r0} 0 0 1 0 ${-r0}Z`
}

type Ink = { fill: string; edge: string }

function Leg({ angles, k, ink }: { angles: Pose["legF"]; k: number; ink: Ink }) {
  const [thigh, shin, foot] = angles
  // a sola fica para o lado em que o pé aponta
  const toe = Math.cos((foot * Math.PI) / 180) < 0 ? -1 : 1
  return (
    <g data-bone="coxa" transform={`rotate(${thigh})`} fill={ink.fill} stroke={ink.edge} strokeWidth="10">
      <path d={limb(BONE.thigh * k, 52, 36)} />
      <g data-bone="perna" transform={`translate(${BONE.thigh * k} 0) rotate(${shin - thigh})`}>
        {/* barra larga da calça de capoeira */}
        <path d={limb(BONE.shin * k, 38, 25)} />
        <g data-bone="pe" transform={`translate(${BONE.shin * k} 0) rotate(${foot - shin}) scale(1 ${toe})`}>
          <path d="M-14 -20C14 -20 30 -10 66 -3Q80 4 70 14C40 18 4 18 -18 14Q-26 -6 -14 -20Z" />
        </g>
      </g>
    </g>
  )
}

function Arm({ angles, torso, ink }: { angles: Pose["armF"]; torso: number; ink: Ink }) {
  const [upper, fore] = angles
  return (
    <g data-bone="braco" transform={`rotate(${upper - torso})`} fill={ink.fill} stroke={ink.edge} strokeWidth="10">
      <path d={limb(BONE.upperArm, 31, 20)} />
      <g data-bone="antebraco" transform={`translate(${BONE.upperArm} 0) rotate(${fore - upper})`}>
        <path d={limb(BONE.forearm, 21, 11)} />
        {/* mão aberta com polegar */}
        <path
          transform={`translate(${BONE.forearm} 0)`}
          d="M-4 -12L20 -17L48 -12L52 -6L30 -5L54 0L52 7L28 6L46 13L40 18L14 14L12 27L2 24L-4 12Z"
        />
      </g>
    </g>
  )
}

/** contorno atrás e preenchimento por cima: separa membros sem marcar costura nas juntas */
function halo(edge: string, color: string, draw: (ink: Ink) => ReactNode) {
  return (
    <>
      {draw({ fill: edge, edge })}
      {draw({ fill: color, edge: "none" })}
    </>
  )
}

export function Fighter({ actor, color, edge }: { actor: ActorState; color: string; edge: string }) {
  const p = actor.pose
  const chest = `rotate(${p.torso}) translate(${BONE.torso} 0)`
  return (
    <g
      data-actor={actor.id}
      strokeLinejoin="round"
      transform={`translate(${actor.x} ${actor.y}) scale(${actor.flip ? -actor.scale : actor.scale} ${actor.scale})`}
    >
      {/* membros de trás */}
      <g transform={chest}>
        {halo(edge, color, (ink) => <Arm angles={p.armB} torso={p.torso} ink={ink} />)}
      </g>
      {halo(edge, color, (ink) => <Leg angles={p.legB} k={p.kB} ink={ink} />)}
      <g data-bone="tronco" transform={`rotate(${p.torso})`} fill={color}>
        {/* quadril estreito, cintura e ombros largos */}
        <path d="M-30 -46C20 -58 60 -42 105 -44C150 -62 175 -84 215 -72Q250 -52 236 -12L236 22Q248 62 212 74C170 82 145 54 100 44C60 42 20 56 -30 46Q-56 0 -30 -46Z" />
      </g>
      {halo(edge, color, (ink) => <Leg angles={p.legF} k={p.kF} ink={ink} />)}
      <g transform={chest}>
        <g data-bone="cabeca" transform={`rotate(${p.head - p.torso})`} fill={color}>
          <path d={limb(BONE.neck * 0.7, 26, 22)} />
          <g transform={`translate(${BONE.neck} 0)`}>
            <ellipse rx="48" ry="41" />
            {/* queixo voltado para a frente */}
            <path d="M-46 2L-34 46L2 38Z" />
            {/* cabelo crespo: volume arredondado no topo e na nuca */}
            {[[40, -22], [50, 2], [42, 26], [22, -38], [26, 20], [2, -42], [-18, -38]].map(([cx, cy]) => (
              <circle key={`${cx},${cy}`} cx={cx} cy={cy} r="19" />
            ))}
          </g>
        </g>
      </g>
      <g transform={chest}>
        {halo(edge, color, (ink) => <Arm angles={p.armF} torso={p.torso} ink={ink} />)}
      </g>
    </g>
  )
}
