"use client"

import { useCallback, useEffect, useState } from "react"

import type { Say } from "@/components/dashboard/overlays"
import { apiFetch, readApiError } from "@/lib/api-client"
import { readSongs, SITE_KEYS, type Song } from "@/lib/site-content"
import { checkDrafts, MAX_IMPORT_SONGS, type NewSong } from "@/lib/song-import"

const JSON_HEADERS = { "Content-Type": "application/json" }

async function fetchSongs() {
  const response = await apiFetch("/api/musicas?all=1", { cache: "no-store" })
  if (!response.ok) throw new Error(await readApiError(response))
  return ((await response.json()) as { songs: Song[] }).songs
}

async function uploadFile(file: File) {
  const body = new FormData()
  body.append("file", file)
  const response = await apiFetch("/api/musicas/upload", { method: "POST", body })
  if (!response.ok) throw new Error(await readApiError(response))
  return (await response.json()) as { url: string; publicId: string }
}

/** Envia os arquivos escolhidos e troca as URLs pelas da Cloudinary. */
async function withUploads({ audioFile, imageFile, ...song }: NewSong) {
  const audio = audioFile ? await uploadFile(audioFile) : null
  const image = imageFile ? await uploadFile(imageFile) : null
  return {
    ...song,
    ...(audio ? { audio: audio.url, audioPublicId: audio.publicId } : {}),
    ...(image ? { image: image.url, imagePublicId: image.publicId } : {}),
  }
}

/** Músicas salvas neste navegador pela versão antiga que ainda não estão no banco. */
function localSongs(existing: Song[]) {
  if (!window.localStorage.getItem(SITE_KEYS.songs)) return []
  return checkDrafts(readSongs(), existing)
    .filter((r) => !r.error)
    .map((r) => r.draft as NewSong)
    .slice(0, MAX_IMPORT_SONGS)
}

const message = (error: unknown) =>
  error instanceof Error && !(error instanceof TypeError) ? error.message : "Falha de conexão. Tente novamente."

/** Estado e operações da aba Músicas do painel. */
export function useSongsAdmin(say: Say, enabled: boolean) {
  const [songs, setSongs] = useState<Song[]>([])
  const [loading, setLoading] = useState(true)
  const [busy, setBusy] = useState(false)
  const [importable, setImportable] = useState<NewSong[]>([])

  const reload = useCallback(
    () =>
      fetchSongs()
        .then((list) => {
          setSongs(list)
          setImportable(localSongs(list))
        })
        .catch((e) => say(message(e), { error: true }))
        .finally(() => setLoading(false)),
    // say só dispara o toast; não precisa recriar a função
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [],
  )

  useEffect(() => {
    if (enabled) void reload()
  }, [reload, enabled])

  const run = async (task: () => Promise<string>) => {
    setBusy(true)
    try {
      const done = await task()
      await reload()
      say(done)
      return true
    } catch (error) {
      await reload()
      say(message(error), { error: true })
      return false
    } finally {
      setBusy(false)
    }
  }

  const send = async (url: string, method: string, body?: unknown) => {
    const response = await apiFetch(url, {
      method,
      ...(body ? { headers: JSON_HEADERS, body: JSON.stringify(body) } : {}),
    })
    if (!response.ok) throw new Error(await readApiError(response))
    return response.json()
  }

  /** Devolve false só quando nada foi salvo, para o diálogo continuar aberto. */
  const add = (items: NewSong[]) =>
    run(async () => {
      const ready: Awaited<ReturnType<typeof withUploads>>[] = []
      let failure = ""
      for (const item of items) {
        try {
          ready.push(await withUploads(item))
        } catch (error) {
          failure = message(error)
        }
      }
      if (!ready.length) throw new Error(failure)
      const data = (await send("/api/musicas", "POST", { songs: ready })) as {
        songs: Song[]
        skipped: { reason: string }[]
      }
      if (!data.songs.length) throw new Error(data.skipped[0]?.reason ?? "Nenhuma música adicionada.")
      return [
        data.songs.length === 1 ? "Música adicionada" : `${data.songs.length} músicas adicionadas`,
        data.skipped.length ? `${data.skipped.length} duplicada(s)` : "",
        failure && `${items.length - ready.length} com falha no envio: ${failure}`,
        data.songs.some((s) => !s.rights) ? "direitos pendentes" : "",
      ].filter(Boolean).join(" · ")
    })

  const update = (id: string, song: NewSong) =>
    run(async () => {
      await send(`/api/musicas/${id}`, "PATCH", await withUploads(song))
      return song.rights ? "Música salva com direitos confirmados" : "Música salva (direitos pendentes)"
    })

  const setPublished = (ids: string[], published: boolean) =>
    run(async () => {
      await Promise.all(ids.map((id) => send(`/api/musicas/${id}`, "PATCH", { published })))
      const blocked = published ? songs.filter((s) => ids.includes(s.id) && !s.rights).length : 0
      if (blocked) return `${blocked} música(s) sem direitos confirmados não aparecem no site`
      return published ? "Publicação atualizada" : "Música(s) despublicada(s)"
    })

  const remove = (ids: string[]) =>
    run(async () => {
      await Promise.all(ids.map((id) => send(`/api/musicas/${id}`, "DELETE")))
      return ids.length === 1 ? "Música removida" : "Músicas removidas"
    })

  return { songs, loading, busy, importable, add, update, setPublished, remove }
}
