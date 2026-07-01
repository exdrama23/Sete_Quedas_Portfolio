"use client"

import { useRef, useEffect, type ReactNode } from "react"
import gsap from "gsap"
import { ScrollTrigger } from "gsap/ScrollTrigger"

gsap.registerPlugin(ScrollTrigger)

interface ScrollRevealProps {
  children: ReactNode
  className?: string
  as?: "section" | "div"
  id?: string
}

const animations: Record<string, gsap.TweenVars> = {
  rise: { y: 80, opacity: 0 },
  lateral: { x: -80, opacity: 0 },
  hit: { scale: 0.85, y: 40, opacity: 0 },
  zoom: { scale: 0.6, opacity: 0 },
}

const animTo: Record<string, gsap.TweenVars> = {
  rise: { y: 0, opacity: 1, duration: 1, ease: "power3.out" },
  lateral: { x: 0, opacity: 1, duration: 1, ease: "power3.out" },
  hit: { scale: 1, y: 0, opacity: 1, duration: 0.8, ease: "back.out(1.7)" },
  zoom: { scale: 1, opacity: 1, duration: 0.9, ease: "power2.out" },
}

export default function ScrollReveal({
  children,
  className = "",
  as: Tag = "section",
  id,
}: ScrollRevealProps) {
  const ref = useRef<HTMLDivElement>(null!)

  useEffect(() => {
    const el = ref.current
    const targets = el.querySelectorAll<HTMLElement>("[data-reveal]")

    if (!targets.length) return

    const ctx = gsap.context(() => {
      targets.forEach((t) => {
        const type = t.getAttribute("data-reveal-type") || "rise"
        const fromVars = animations[type] || animations.rise
        const toVars = animTo[type] || animTo.rise

        if (type === "stagger") {
          gsap.fromTo(
            t.querySelectorAll("[data-stagger]"),
            fromVars,
            {
              ...toVars,
              stagger: 0.3,
              scrollTrigger: {
                trigger: t,
                start: "top 82%",
                toggleActions: "play none none reverse",
              },
            },
          )
        } else {
          const stagger = type === "zoom" ? 0.15 : 0.12
          gsap.fromTo(
            t,
            fromVars,
            {
              ...toVars,
              stagger,
              scrollTrigger: {
                trigger: el,
                start: "top 82%",
                toggleActions: "play none none reverse",
              },
            },
          )
        }
      })
    }, el)

    return () => ctx.revert()
  }, [])

  return (
    <Tag ref={ref} className={className} id={id}>
      {children}
    </Tag>
  )
}
