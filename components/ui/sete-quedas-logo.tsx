// Emblema desenhado em código, inspirado na logo: anel vermelho, centro amarelo, contorno preto.
// Vai dentro de um <svg>, centrado em 0,0.

const BLACK = "#111111"
const RED = "#d71920"
const YELLOW = "#ffe100"

export default function SeteQuedasLogo({ r }: { r: number }) {
  return (
    <g transform={"scale(" + r / 100 + ")"}>
      <circle r={100} fill={BLACK} />
      <circle r={97} fill={RED} />
      <circle r={68} fill={BLACK} />
      <circle r={65} fill={YELLOW} />
    </g>
  )
}
