import type { ReactNode } from "react"

const title = "font-display text-[clamp(2.3rem,6vw,4.9rem)] font-semibold leading-[1.05] tracking-tight"

/** Dado real que ainda falta: fica visível na página. */
export const Placeholder = ({ children }: { children: ReactNode }) => (
  <span className="inline-block rounded-md border-2 border-dashed border-current px-2 py-0.5 text-sm font-semibold opacity-70">[{children}]</span>
)

const STEPS = [
  { title: "Mande uma mensagem", text: "Use o formulário no fim da página.", className: "bg-stone-200" },
  { title: "Escolha o dia", text: "Veja os dias de aula e o local no mapa.", className: "bg-amber-500 text-stone-950" },
  { title: "Apareça na aula", text: <Placeholder>O QUE LEVAR E VESTIR</Placeholder>, className: "bg-stone-900 text-amber-50 ring-1 ring-amber-500" },
]

export function Passos() {
  return (
    <div className="mx-auto max-w-[1180px] px-5 pb-28 pt-20 md:pt-28">
      <h2 data-v3="title" className={title}>Três passos, e é só gingar.</h2>
      {/* Cada passo para no topo e o seguinte sobe por cima. Com "reduzir movimento", lista normal. */}
      <ol className="mt-10 grid gap-4 motion-safe:gap-[35svh]">
        {STEPS.map((step, i) => (
          <li
            key={step.title}
            data-v3={i === STEPS.length - 1 ? "traveler" : undefined}
            // a margem iguala as bases, para a pilha sair junta
            style={{ top: 96 + i * 20, marginBottom: (STEPS.length - 1 - i) * 20 }}
            className={`grid min-h-52 shadow-[0_-12px_32px_rgba(0,0,0,0.18)] motion-safe:sticky motion-safe:min-h-72 grid-cols-[auto_1fr] items-center gap-7 rounded-[28px] px-7 py-8 ${step.className}`}>
            <b className="font-display text-[clamp(4rem,10vw,8rem)] leading-none">{i + 1}</b>
            <div>
              <h3 className="mb-2 font-display text-2xl md:text-4xl">{step.title}</h3>
              <p>{step.text}</p>
            </div>
          </li>
        ))}
      </ol>
    </div>
  )
}

const QUESTIONS = ["Preciso de experiência?", "Qual a idade mínima?", "Quanto custa?", "O que devo vestir?"]

export function Duvidas() {
  return (
    <div id="duvidas" className="mx-auto max-w-[1180px] px-5 pb-28 pt-20 md:pt-28">
      <h2 data-v3="title" className={`mb-8 ${title}`}>Dúvidas</h2>
      {QUESTIONS.map((question, i) => (
        <details key={question} data-v3="rise" className="group border-b border-stone-400">
          <summary className="flex min-h-16 cursor-pointer list-none items-center justify-between gap-3 text-lg font-semibold [&::-webkit-details-marker]:hidden">
            {question}
            <span aria-hidden className="text-3xl font-normal transition-transform group-open:rotate-45">+</span>
          </summary>
          <p className="pb-5">
            <Placeholder>RESPOSTA {i + 1}</Placeholder>
          </p>
        </details>
      ))}
    </div>
  )
}

export function ChamadaFinal() {
  return (
    <div className="relative flex min-h-[92svh] items-end text-amber-50">
      <div data-v3="frame" className="absolute inset-0">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/grupo.webp" alt="Grupo de Capoeira Sete Quedas reunido" loading="lazy" className="h-full w-full object-cover" />
        <div className="absolute inset-0 bg-gradient-to-b from-stone-950/10 to-stone-950/95 to-80%" />
      </div>
      <div className="relative mx-auto w-full max-w-[1180px] px-5 pb-20">
        <h2 data-v3="title" className={`mb-7 ${title}`}>Sua próxima roda começa aqui.</h2>
        <a href="#contato" className="inline-block rounded-full bg-amber-500 px-7 py-3.5 text-sm font-bold uppercase tracking-wider text-stone-950 hover:bg-amber-400">
          Quero participar
        </a>
      </div>
    </div>
  )
}
