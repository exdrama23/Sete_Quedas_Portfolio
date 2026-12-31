"use client"

import { useState } from "react"

// Placeholders: ainda não há depoimentos reais.
// Anotado, não implementado: só quem tem cadastro no site poderá deixar depoimento.
const ROWS = [0, 1].map((row) => [1, 2, 3, 4].map((i) => i + row * 4))

function Card({ n, dark }: { n: number; dark: boolean }) {
  return (
    <div className={`grid gap-4 rounded-3xl p-6 ${dark ? "bg-stone-900 text-amber-50" : "bg-white"}`}>
      <p className="font-display text-xl font-semibold">[DEPOIMENTO {n}]</p>
      <span className="text-sm">[NOME {n}] · aluno cadastrado</span>
    </div>
  )
}

export default function Depoimentos() {
  const [all, setAll] = useState(false)

  return (
    <div data-v3="testimonials" className="pb-28 pt-20 md:pt-28">
      <div className="mx-auto max-w-[1180px] px-5">
        <h2 data-v3="title" className="font-display text-[clamp(2.3rem,6vw,4.9rem)] font-semibold leading-[1.05] tracking-tight">Quem treina conta</h2>
        <p className="mt-4 text-stone-600">Em breve, somente quem tem cadastro no site poderá deixar um depoimento.</p>
        <button
          type="button"
          onClick={() => setAll((value) => !value)}
          aria-expanded={all}
          className="mt-4 rounded-full bg-amber-500 px-7 py-3.5 text-sm font-bold text-stone-950 hover:bg-amber-400"
        >
          {all ? "Ver menos" : "Ver todos"}
        </button>
      </div>

      {all && (
        <div className="mx-auto mt-12 grid max-w-[1180px] gap-3.5 px-5 sm:grid-cols-2 lg:grid-cols-4">
          {ROWS.flatMap((row, i) => row.map((n) => <Card key={n} n={n} dark={i === 1} />))}
        </div>
      )}
      {/* As trilhas ficam no DOM para o GSAP não perder as referências. */}
      <div className={all ? "hidden" : "mt-12 grid gap-3.5"}>
        {ROWS.map((row, i) => (
          <div key={i} className="overflow-x-auto motion-safe:overflow-hidden">
            <div data-v3="marquee" className="flex w-max py-1">
              {[false, true].map((copy) => (
                <div key={String(copy)} aria-hidden={copy || undefined} className={`flex gap-3.5 pr-3.5 ${copy ? "motion-reduce:hidden" : ""}`}>
                  {row.map((n) => (
                    <div key={n} className="w-[min(330px,78vw)]">
                      <Card n={n} dark={i === 1} />
                    </div>
                  ))}
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
