"use client"

import dynamic from "next/dynamic"
import { useEffect, useState } from "react"

/**
 * Carrega o fundo WebGL só depois da página ficar ociosa.
 * Mantém o three.js fora do bundle inicial e evita competir com o LCP.
 */
const SceneCanvas = dynamic(() => import("./SceneCanvas"), { ssr: false })

function StaticBackdrop() {
  return (
    <div className="fixed inset-0 -z-10 bg-[#0c0a09]">
      <div
        aria-hidden
        className="absolute inset-0"
        style={{
          background:
            "radial-gradient(70% 60% at 70% 30%, rgba(217,119,6,0.10), transparent 70%), radial-gradient(60% 50% at 20% 80%, rgba(68,64,60,0.18), transparent 70%)",
        }}
      />
    </div>
  )
}

export default function DeferredSceneCanvas() {
  const [ready, setReady] = useState(false)

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return

    const idle = window as Window & {
      requestIdleCallback?: (cb: () => void, opts?: { timeout: number }) => number
      cancelIdleCallback?: (id: number) => void
    }

    if (idle.requestIdleCallback) {
      const id = idle.requestIdleCallback(() => setReady(true), { timeout: 2500 })
      return () => idle.cancelIdleCallback?.(id)
    }

    const timeout = window.setTimeout(() => setReady(true), 900)
    return () => window.clearTimeout(timeout)
  }, [])

  return ready ? <SceneCanvas /> : <StaticBackdrop />
}
