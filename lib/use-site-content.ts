"use client"

import { useEffect, useState } from "react"

import type { Song } from "@/lib/site-content"
import type { GalleryFolderDTO } from "@/lib/gallery-types"

/** Músicas publicadas, vindas da API. */
export function useSiteSongs(): Song[] {
  const [songs, setSongs] = useState<Song[]>([])

  useEffect(() => {
    let active = true
    fetch("/api/musicas", { cache: "no-store" })
      .then(async (response) => {
        if (!response.ok) throw new Error()
        const data = (await response.json()) as { songs: Song[] }
        if (active) setSongs(data.songs)
      })
      .catch(() => {
        if (active) setSongs([])
      })
    return () => {
      active = false
    }
  }, [])

  return songs
}

/** Pastas visíveis da galeria, vindas da API. `folders` é null enquanto carrega. */
export function useGalleryFolders() {
  const [folders, setFolders] = useState<GalleryFolderDTO[] | null>(null)
  const [error, setError] = useState(false)
  const [bannerId, setBannerId] = useState<string | null>(null)

  useEffect(() => {
    let active = true
    fetch("/api/galeria", { cache: "no-store" })
      .then(async (response) => {
        if (!response.ok) throw new Error()
        const data = (await response.json()) as { folders: GalleryFolderDTO[]; bannerId?: string | null }
        if (!active) return
        setFolders(data.folders)
        setBannerId(data.bannerId ?? null)
      })
      .catch(() => {
        if (active) setError(true)
      })
    return () => {
      active = false
    }
  }, [])

  return { folders, error, bannerId }
}
