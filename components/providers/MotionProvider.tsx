"use client"

import { MotionConfig } from "framer-motion"
import type { ReactNode } from "react"

/**
 * Respeita a preferência do sistema por menos movimento em toda a árvore.
 * Com `reducedMotion="user"`, o framer-motion desativa animações de
 * transform/layout para quem usa `prefers-reduced-motion: reduce`.
 */
export default function MotionProvider({ children }: { children: ReactNode }) {
  return <MotionConfig reducedMotion="user">{children}</MotionConfig>
}
