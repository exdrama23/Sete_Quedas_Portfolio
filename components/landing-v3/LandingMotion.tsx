"use client"

import { useLayoutEffect, useRef, type ReactNode } from "react"
import { gsap } from "gsap"
import { ScrollTrigger } from "gsap/ScrollTrigger"

import { getIntroDone, subscribeIntroDone } from "@/components/ui/capoeira-intro"

/**
 * O formulário começa com o tamanho, o lugar e a cara do passo 3 (que some) e cresce até o seu lugar.
 * A rolagem percorre a mesma distância que o card desce, então o topo dele fica parado na tela.
 */
function morph(step: HTMLElement, card: HTMLElement) {
  const face = step.cloneNode(true) as HTMLElement
  face.setAttribute("aria-hidden", "true")
  card.append(face)
  const columns = Array.from(card.children).filter((child) => child !== face) as HTMLElement[]
  const size = { x: 0, y: 0, width: 1, right: 0, bottom: 0, radius: 24 }
  const measure = () => {
    card.style.transform = ""
    const from = step.getBoundingClientRect()
    const to = card.getBoundingClientRect()
    size.x = from.left - to.left
    size.y = to.top - from.top
    size.width = to.width
    size.right = to.width - from.width
    // o conteúdo encolhe junto com a largura, a partir do canto do card, para não ser cortado nos lados
    columns.forEach((column) => (column.style.transformOrigin = `${-column.offsetLeft}px ${-column.offsetTop}px`))
    size.bottom = to.height - from.height
    size.radius = parseFloat(getComputedStyle(card).borderTopLeftRadius)
    Object.assign(face.style, { position: "absolute", left: "0", top: "0", margin: "0", width: `${from.width}px`, height: `${from.height}px`, boxShadow: "none", background: "transparent", pointerEvents: "none", zIndex: "30" })
  }
  const between = gsap.utils.clamp(0, 1)
  const from = getComputedStyle(step).backgroundColor
  const to = getComputedStyle(card).backgroundColor
  const background = card.style.backgroundColor
  const render = (p: number) => {
    const rest = 1 - p
    const done = p === 1
    step.style.visibility = p > 0 ? "hidden" : ""
    card.style.opacity = p > 0 ? "" : "0"
    card.style.transform = done ? "" : `translate(${size.x * rest}px, ${-size.y * rest}px)`
    // aberto, sem recorte: a lista de países passa da borda do card
    card.style.clipPath = done ? "" : `inset(0px ${size.right * rest}px ${size.bottom * rest}px 0px round ${gsap.utils.interpolate(28, size.radius, p)}px)`
    card.style.backgroundColor = done ? background : `color-mix(in srgb, ${to} ${between((p - 0.15) / 0.5) * 100}%, ${from})`
    face.style.opacity = String(1 - between((p - 0.1) / 0.35))
    face.style.visibility = p > 0.45 ? "hidden" : ""
    columns.forEach((column) => {
      column.style.opacity = done ? "" : String(between((p - 0.4) / 0.5))
      column.style.transform = done ? "" : `scale(${(size.width - size.right * rest) / size.width})`
    })
  }
  const trigger = ScrollTrigger.create({
    trigger: step,
    start: () => `top ${parseFloat(getComputedStyle(step).top)}px`,
    end: () => {
      measure()
      return `+=${size.y}`
    },
    invalidateOnRefresh: true,
    onUpdate: (self) => render(self.progress),
    onRefresh: (self) => {
      measure()
      render(self.progress)
    },
  })
  render(trigger.progress)
  return () => {
    trigger.kill()
    face.remove()
    for (const element of [step, card, ...columns]) for (const property of ["visibility", "opacity", "transform", "transform-origin", "clip-path"]) element.style.removeProperty(property)
    card.style.backgroundColor = background
  }
}

/** Animações de rolagem da landing. Com "reduzir movimento", nada é registrado e o layout fica estático. */
export default function LandingMotion({ children }: { children: ReactNode }) {
  const root = useRef<HTMLDivElement>(null)

  useLayoutEffect(() => {
    gsap.registerPlugin(ScrollTrigger)
    const scope = root.current!
    const all = (name: string) => gsap.utils.toArray<HTMLElement>(`[data-v3="${name}"]`, scope)
    const mm = gsap.matchMedia()

    mm.add("(prefers-reduced-motion: no-preference)", () => {
      // hero: entra quando a abertura termina
      const entrance = gsap
        .timeline({ paused: true })
        .from(all("hero-line"), { yPercent: 110, duration: 1, stagger: 0.12, ease: "power4.out" })
        .from(all("hero-fade"), { y: 24, autoAlpha: 0, stagger: 0.1 }, "-=0.6")
        .from(all("rope"), { strokeDasharray: 2200, strokeDashoffset: 2200, duration: 1.6 }, "<")
        .from(all("bubble"), { scale: 0.4, autoAlpha: 0, y: 20, stagger: 0.45, ease: "back.out(2)" }, "-=1")
      const start = () => {
        entrance.play()
        ScrollTrigger.refresh()
      }
      let unsubscribe: (() => void) | undefined
      if (getIntroDone()) start()
      else unsubscribe = subscribeIntroDone(start)

      // a folha seguinte cobre o hero enquanto ele esmaece
      gsap.to(all("hero-body"), {
        opacity: 0.35,
        scale: 0.94,
        ease: "none",
        scrollTrigger: { trigger: all("sheet")[0], start: "top bottom", end: "top top", scrub: true },
      })

      // mestres e sobre ficam presos enquanto a folha seguinte sobe por cima
      const sheetOf = (selector: string) => scope.querySelector(selector)?.closest<HTMLElement>('[data-v3="sheet"]')
      ;[
        [sheetOf("#mestres"), sheetOf("#sobre")],
        [sheetOf("#sobre"), sheetOf("#eventos")],
      ].forEach(([under, over]) => {
        if (!under || !over) return
        gsap.to(under.firstElementChild, {
          opacity: 0.35,
          scale: 0.94,
          ease: "none",
          scrollTrigger: {
            trigger: under,
            // folha mais baixa que a tela prende pelo topo; mais alta, só depois de aparecer inteira
            start: () => (under.offsetHeight < window.innerHeight ? "top top" : "bottom bottom"),
            end: "+=100%",
            pin: under,
            pinSpacing: false,
            scrub: true,
            invalidateOnRefresh: true,
          },
        })
      })

      all("title").forEach((title) =>
        gsap.from(title, { y: 50, autoAlpha: 0, duration: 0.9, ease: "power4.out", scrollTrigger: { trigger: title, start: "top 88%" } }),
      )
      all("rise").forEach((item) =>
        gsap.from(item, { y: 60, autoAlpha: 0, duration: 0.8, ease: "power3.out", scrollTrigger: { trigger: item, start: "top 92%" } }),
      )

      // chamada final: a foto abre de um quadro para a folha toda
      all("frame").forEach((frame) =>
        gsap.fromTo(
          frame,
          { clipPath: "inset(18% 14% 18% 14% round 40px)" },
          { clipPath: "inset(0% 0% 0% 0% round 0px)", ease: "none", scrollTrigger: { trigger: frame, start: "top 80%", end: "top 10%", scrub: true } },
        ),
      )

      // contato: o card do passo 3 se transforma no formulário enquanto desce até a divisa
      const [card] = all("form-card")
      const lastStep = scope.querySelector<HTMLElement>("#passos li:last-child")
      const unmorph = card && lastStep ? morph(lastStep, card) : undefined

      // depoimentos: passam sozinhos, em sentidos opostos; param sob o ponteiro
      const loops = all("marquee").map((row, i) =>
        gsap.fromTo(row, { xPercent: i ? -50 : 0 }, { xPercent: i ? 0 : -50, duration: 32, ease: "none", repeat: -1 }),
      )
      const [testimonials] = all("testimonials")
      const pause = () => loops.forEach((loop) => loop.pause())
      const play = () => loops.forEach((loop) => loop.play())
      const rows = all("marquee")
      rows.forEach((row) => {
        row.addEventListener("pointerenter", pause)
        row.addEventListener("pointerleave", play)
      })
      // "Ver todos" muda a altura da página
      const resize = new ResizeObserver(() => ScrollTrigger.refresh())
      if (testimonials) resize.observe(testimonials)

      return () => {
        unmorph?.()
        unsubscribe?.()
        resize.disconnect()
        rows.forEach((row) => {
          row.removeEventListener("pointerenter", pause)
          row.removeEventListener("pointerleave", play)
        })
      }
    })

    return () => mm.revert()
  }, [])

  return <div ref={root}>{children}</div>
}
