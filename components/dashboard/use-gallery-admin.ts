"use client"

import { useCallback, useEffect, useState } from "react"

import type { Say } from "@/components/dashboard/overlays"
import { apiFetch, readApiError } from "@/lib/api-client"
import {
  GALLERY_MAX_FILE_BYTES,
  GALLERY_UPLOAD_TYPES,
  type GalleryFolderDTO,
} from "@/lib/gallery-types"

async function fetchFolders() {
  const response = await apiFetch("/api/galeria?all=1", { cache: "no-store" })
  if (!response.ok) throw new Error(await readApiError(response))
  return (await response.json()) as { folders: GalleryFolderDTO[]; bannerId: string | null }
}

/** Estado e operações da aba Galeria do painel. */
export function useGalleryAdmin(say: Say, enabled: boolean) {
  const [folders, setFolders] = useState<GalleryFolderDTO[]>([])
  const [bannerId, setBannerId] = useState<string | null>(null)
  const [loading, setLoading] = useState(true)
  const [busy, setBusy] = useState(false)
  const [progress, setProgress] = useState<{ done: number; total: number } | null>(null)

  const reload = useCallback(
    () =>
      fetchFolders()
        .then((data) => {
          setFolders(data.folders)
          setBannerId(data.bannerId)
        })
        .catch((e: Error) => say(e.message, { error: true }))
        .finally(() => setLoading(false)),
    // say só dispara o toast; não precisa recriar a função
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [],
  )

  useEffect(() => {
    if (enabled) void reload()
  }, [reload, enabled])

  /** Faz a chamada, recarrega a lista e devolve o corpo (ou null em erro). */
  const request = async (url: string, method: string, body: unknown, success: string) => {
    setBusy(true)
    try {
      const response = await apiFetch(url, {
        method,
        ...(body ? { headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) } : {}),
      })
      if (!response.ok) {
        say(await readApiError(response), { error: true })
        return null
      }
      const data = (await response.json()) as { folder?: { id: string } }
      await reload()
      say(success)
      return data
    } catch {
      say("Falha de conexão. Tente novamente.", { error: true })
      return null
    } finally {
      setBusy(false)
    }
  }

  /** Envia um arquivo por requisição (progresso e corpo pequeno). */
  const upload = async (folderId: string, selected: File[]) => {
    const files = selected.filter((f) => GALLERY_UPLOAD_TYPES.includes(f.type) && f.size <= GALLERY_MAX_FILE_BYTES)
    const skipped = selected.length - files.length
    if (files.length === 0) return say("Nenhuma imagem JPEG, PNG ou WebP de até 10 MB.", { error: true })

    setBusy(true)
    let sent = 0
    let error = ""
    for (const [i, file] of files.entries()) {
      setProgress({ done: i, total: files.length })
      const body = new FormData()
      body.append("folderId", folderId)
      body.append("files", file)
      try {
        const response = await apiFetch("/api/galeria/upload", { method: "POST", body })
        if (response.ok) {
          sent++
          continue
        }
        error = await readApiError(response)
        // Falha de configuração, permissão ou pasta: não adianta insistir.
        if (response.status !== 502 && response.status !== 400) break
      } catch {
        error = "Falha de conexão. Tente novamente."
      }
    }
    setProgress(null)
    await reload()
    setBusy(false)

    const notes = [
      `${sent} de ${files.length} enviada${files.length === 1 ? "" : "s"}`,
      skipped ? `${skipped} ignorada${skipped === 1 ? "" : "s"}` : "",
      error,
    ]
    say(notes.filter(Boolean).join(" · "), { error: Boolean(error) })
  }

  return { folders, bannerId, loading, busy, progress, request, upload }
}
