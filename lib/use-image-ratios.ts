"use client"

import { useEffect, useState } from "react"

import { optimizedImage } from "@/lib/image"

/**
 * Proporção (largura/altura) de cada foto, medida por uma miniatura mínima: o banco não guarda
 * as dimensões. `ready` fica falso até medir tudo (ou passarem 4 s); o que faltar vale 4:3.
 */
export function useImageRatios(urls: string[]) {
  const [state, setState] = useState<{ key: string; ratios: Record<string, number> }>({ key: "", ratios: {} })
  const key = urls.join("\n")

  useEffect(() => {
    if (!key) return
    let active = true
    const ratios: Record<string, number> = {}
    const publish = () => active && setState({ key, ratios: { ...ratios } })
    const timeout = window.setTimeout(publish, 4000)

    void Promise.all(
      key.split("\n").map(
        (url) =>
          new Promise<void>((resolve) => {
            const probe = new Image()
            probe.onload = () => {
              if (probe.naturalHeight) ratios[url] = probe.naturalWidth / probe.naturalHeight
              resolve()
            }
            probe.onerror = () => resolve()
            probe.src = optimizedImage(url, 32)
          }),
      ),
    ).then(() => {
      window.clearTimeout(timeout)
      publish()
    })

    return () => {
      active = false
      window.clearTimeout(timeout)
    }
  }, [key])

  return { ready: state.key === key, ratio: (url: string) => state.ratios[url] ?? 4 / 3 }
}

const subscribeResize = (onChange: () => void) => {
  window.addEventListener("resize", onChange)
  return () => window.removeEventListener("resize", onChange)
}

export { subscribeResize }

/** Colunas do mosaico: uma a cada ~280px, entre 2 e 8. */
export const masonryColumns = (width: number) => Math.max(2, Math.min(8, Math.floor(width / 280)))

/** Distribui os itens sempre no grupo (linha ou coluna) mais curto. */
export function distribute<T>(items: T[], count: number, size: (item: T) => number) {
  const totals = Array<number>(count).fill(0)
  const groups = totals.map((): T[] => [])
  for (const item of items) {
    const i = totals.indexOf(Math.min(...totals))
    totals[i] += size(item)
    groups[i].push(item)
  }
  return groups
}
