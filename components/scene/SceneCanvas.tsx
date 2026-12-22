"use client"

import { useEffect, useState } from "react"
import { Canvas } from "@react-three/fiber"
import HeroShader from "./HeroShader"

/**
 * Fundo WebGL do herói.
 *
 * Para não pesar no restante do site:
 * - só monta o canvas depois da primeira pintura;
 * - não roda nada se o sistema pede menos movimento;
 * - congela o render quando a aba está oculta ou o usuário passou do herói;
 * - trabalha com DPR baixo e sem antialias (o shader é suave por natureza).
 */
export default function SceneCanvas() {
  const [enabled, setEnabled] = useState(false)
  const [running, setRunning] = useState(true)

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return

    const id = requestAnimationFrame(() => setEnabled(true))

    let frame = 0
    const sync = () => {
      setRunning(!document.hidden && window.scrollY < window.innerHeight * 1.4)
    }
    const onScroll = () => {
      if (frame) return
      frame = requestAnimationFrame(() => {
        frame = 0
        sync()
      })
    }

    window.addEventListener("scroll", onScroll, { passive: true })
    document.addEventListener("visibilitychange", sync)
    sync()

    return () => {
      cancelAnimationFrame(id)
      cancelAnimationFrame(frame)
      window.removeEventListener("scroll", onScroll)
      document.removeEventListener("visibilitychange", sync)
    }
  }, [])

  return (
    <div className="fixed inset-0 -z-10 bg-[#0c0a09]">
      {/* fallback estático (também usado com prefers-reduced-motion) */}
      <div
        aria-hidden
        className="absolute inset-0"
        style={{
          background:
            "radial-gradient(70% 60% at 70% 30%, rgba(217,119,6,0.10), transparent 70%), radial-gradient(60% 50% at 20% 80%, rgba(68,64,60,0.18), transparent 70%)",
        }}
      />
      {enabled && (
        <Canvas
          camera={{ position: [0, 0, 4], fov: 45 }}
          dpr={[1, 1.25]}
          frameloop={running ? "always" : "never"}
          gl={{ antialias: false, powerPreference: "default", alpha: true }}
        >
          <color attach="background" args={["#0c0a09"]} />
          <HeroShader />
        </Canvas>
      )}
    </div>
  )
}
