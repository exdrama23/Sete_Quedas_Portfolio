"use client"

import { useRef, useEffect, type ReactNode } from "react"

interface StackedSectionProps {
  children: ReactNode;
  zIndex?: number;
  className?: string;
  id?: string;
}

/**
 * Efeito de "herói empilhado" sem GSAP: um único listener de scroll com rAF
 * aplica transform/opacity direto no elemento, o que o browser compõe na GPU.
 */
export default function StackedSection({ children, zIndex = -10, className = "", id }: StackedSectionProps) {
  const sectionRef = useRef<HTMLElement>(null)

  useEffect(() => {
    const section = sectionRef.current
    if (!section) return

    // Com movimento reduzido, mantém a seção estática.
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return

    let frame = 0
    const update = () => {
      frame = 0
      // O elemento é sticky, então `offsetTop` acompanha o scroll. Como esta
      // seção começa no topo do documento, usamos o próprio scrollY.
      const progress = Math.min(1, Math.max(0, window.scrollY / section.offsetHeight))
      section.style.transform = `scale(${1 - progress * 0.08})`
      section.style.opacity = String(1 - progress)
    }
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update)
    }

    window.addEventListener("scroll", onScroll, { passive: true })
    update()

    return () => {
      window.removeEventListener("scroll", onScroll)
      cancelAnimationFrame(frame)
      section.style.transform = ""
      section.style.opacity = ""
    }
  }, [])

  return (
    <section
      ref={sectionRef}
      id={id}
      className={`sticky top-0 h-screen w-full overflow-hidden origin-top will-change-transform ${className}`}
      style={{ zIndex }}
    >
      {children}
    </section>
  )
}
