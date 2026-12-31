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

      all("title").forEach((title) =>
        gsap.from(title, { y: 50, autoAlpha: 0, duration: 0.9, ease: "power4.out", scrollTrigger: { trigger: title, start: "top 88%" } }),
      )
      all("rise").forEach((item) =>
        gsap.from(item, { y: 60, autoAlpha: 0, duration: 0.8, ease: "power3.out", scrollTrigger: { trigger: item, start: "top 92%" } }),
      )

      // história: cena presa; foto e texto de cada capítulo entram em sequência
      const [story] = all("story")
      if (story) {
        story.dataset.pinned = ""
        const photos = all("story-photo")
        const texts = all("story-text")
        gsap.set(photos.slice(1), { clipPath: "inset(100% 0 0 0)" })
        gsap.set(texts.slice(1), { autoAlpha: 0, y: 60 })
        const timeline = gsap.timeline({ scrollTrigger: { trigger: story, start: "top top", end: "+=260%", pin: true, scrub: 0.6 } })
        for (let i = 1; i < texts.length; i++) {
          timeline
            .to(texts[i - 1], { autoAlpha: 0, y: -60, duration: 0.5 }, "+=0.6")
            .to(photos[i], { clipPath: "inset(0% 0 0 0)", duration: 1 }, "<")
            .to(texts[i], { autoAlpha: 1, y: 0, duration: 0.5 }, "-=0.4")
        }
        timeline.to({}, { duration: 0.6 })
      }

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
        if (story) delete story.dataset.pinned
      }
    })

    return () => mm.revert()
  }, [])

  return <div ref={root}>{children}</div>
}
