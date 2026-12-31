"use client"

import { useLayoutEffect, useRef, type ReactNode } from "react"
import { gsap } from "gsap"
import { ScrollTrigger } from "gsap/ScrollTrigger"

import { getIntroDone, subscribeIntroDone } from "@/components/ui/capoeira-intro"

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

      // o último passo desce para a seção seguinte e para no centro da divisa de cores
      const [traveler] = all("traveler")
      const [split] = all("split")
      if (traveler && split) {
        const middle = (element: HTMLElement) => element.getBoundingClientRect().top + element.offsetHeight / 2
        const distance = () => middle(split) - middle(traveler)
        gsap.to(traveler, {
          y: distance,
          ease: "none",
          scrollTrigger: {
            trigger: traveler,
            start: () => `top ${parseFloat(getComputedStyle(traveler).top)}px`,
            // mesma distância de rolagem e de descida: na tela o cartão fica parado e a divisa chega até ele
            end: () => `+=${distance()}`,
            scrub: true,
            invalidateOnRefresh: true,
          },
        })
      }

      // contato: o cartão nasce na borda direita e se desdobra até a largura toda
      all("unfold").forEach((card) =>
        gsap.fromTo(
          card,
          { clipPath: "inset(0% 0% 0% 100% round 24px)" },
          {
            clipPath: "inset(0% 0% 0% 0% round 24px)",
            ease: "none",
            scrollTrigger: { trigger: card, start: "top 90%", end: "top 25%", scrub: true },
            // aberto, sem recorte: a lista de países passa da borda do cartão
            onUpdate() {
              if (this.progress() === 1) card.style.clipPath = ""
            },
          },
        ),
      )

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
