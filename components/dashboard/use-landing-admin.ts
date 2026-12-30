"use client"

import { useCallback, useEffect, useState } from "react"

import type { Say } from "@/components/dashboard/overlays"
import { apiFetch, readApiError } from "@/lib/api-client"
import { GALLERY_MAX_FILE_BYTES, GALLERY_UPLOAD_TYPES } from "@/lib/gallery-types"
import {
  findLandingSection,
  type LandingImage,
  type LandingSectionDTO,
  type LandingSectionKey,
} from "@/lib/landing-sections"
import { DEFAULT_LANDING, readLanding, type LandingContent } from "@/lib/site-content"

/** Onde cada campo do formato antigo (localStorage) vai parar. */
const LEGACY_FIELDS: Record<keyof LandingContent, [LandingSectionKey, ...string[]]> = {
  heroKicker: ["hero", "kicker"],
  heroLine1: ["hero", "line1"],
  heroLine2: ["hero", "line2"],
  heroLine3: ["hero", "line3"],
  heroText: ["hero", "text"],
  heroCtaPrimary: ["hero", "ctaPrimary"],
  heroCtaSecondary: ["hero", "ctaSecondary"],
  heroImage: ["hero", "image"],
  aboutHeadline: ["sobre", "headline"],
  aboutText: ["sobre", "paragraph1"],
  aboutImage: ["sobre", "image1", "image2", "image3"],
}

export type LandingFields = Record<string, string | LandingImage | null>

export interface LandingPatch {
  fields?: LandingFields
  items?: Record<string, string | LandingImage>[]
  visible?: boolean
}

function readLegacyChanges() {
  const stored = readLanding()
  const changes: Partial<Record<LandingSectionKey, LandingFields>> = {}
  for (const name of Object.keys(LEGACY_FIELDS) as (keyof LandingContent)[]) {
    const value = stored[name]
    if (typeof value !== "string" || value === DEFAULT_LANDING[name]) continue
    const [key, ...ids] = LEGACY_FIELDS[name]
    for (const id of ids) {
      const isImage = findLandingSection(key)?.fields.find((f) => f.id === id)?.type === "image"
      ;(changes[key] ??= {})[id] = isImage ? { url: value } : value
    }
  }
  return Object.entries(changes)
}

async function fetchSections() {
  const response = await apiFetch("/api/landing?all=1", { cache: "no-store" })
  if (!response.ok) throw new Error(await readApiError(response))
  return ((await response.json()) as { sections: LandingSectionDTO[] }).sections
}

/** Estado e operações da aba Landing page do painel. */
export function useLandingAdmin(say: Say, enabled: boolean) {
  const [sections, setSections] = useState<LandingSectionDTO[]>([])
  const [loading, setLoading] = useState(true)
  const [busy, setBusy] = useState(false)
  const [canImport, setCanImport] = useState(false)

  const reload = useCallback(
    () =>
      fetchSections()
        .then(setSections)
        .catch((e: Error) => say(e.message, { error: true }))
        .finally(() => setLoading(false)),
    // say só dispara o toast; não precisa recriar a função
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [],
  )

  useEffect(() => {
    if (!enabled) return
    void reload()
    // localStorage só existe no client
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setCanImport(readLegacyChanges().length > 0)
  }, [reload, enabled])

  const patch = async (key: string, body: LandingPatch) => {
    try {
      const response = await apiFetch(`/api/landing/${key}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      })
      return response.ok ? null : await readApiError(response)
    } catch {
      return "Falha de conexão. Tente novamente."
    }
  }

  const save = async (key: string, body: LandingPatch) => {
    setBusy(true)
    const error = await patch(key, body)
    if (!error) await reload()
    setBusy(false)
    if (error) say(error, { error: true })
    else say("Seção salva e publicada", { href: "/" })
    return !error
  }

  const upload = async (file: File): Promise<LandingImage | null> => {
    if (!GALLERY_UPLOAD_TYPES.includes(file.type) || file.size > GALLERY_MAX_FILE_BYTES) {
      say("Use JPEG, PNG ou WebP de até 10 MB.", { error: true })
      return null
    }
    const body = new FormData()
    body.append("file", file)
    setBusy(true)
    try {
      const response = await apiFetch("/api/landing/upload", { method: "POST", body })
      if (!response.ok) {
        say(await readApiError(response), { error: true })
        return null
      }
      return (await response.json()) as LandingImage
    } catch {
      say("Falha de conexão. Tente novamente.", { error: true })
      return null
    } finally {
      setBusy(false)
    }
  }

  const importLocal = async () => {
    if (!window.confirm("Substituir o conteúdo do site pelas edições salvas neste navegador?")) return
    setBusy(true)
    let error: string | null = null
    for (const [key, fields] of readLegacyChanges()) {
      error = (await patch(key, { fields })) ?? error
    }
    await reload()
    setBusy(false)
    say(error ?? "Edições importadas", error ? { error: true } : { href: "/" })
  }

  return { sections, loading, busy, canImport, save, upload, importLocal }
}
