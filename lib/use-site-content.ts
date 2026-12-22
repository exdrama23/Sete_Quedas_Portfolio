"use client"

import { useEffect, useState } from "react"

import {
  DEFAULT_EVENTS,
  DEFAULT_GALLERY,
  DEFAULT_LANDING,
  DEFAULT_RSVPS,
  DEFAULT_SONGS,
  SITE_CONTENT_EVENT,
  readEvents,
  readGallery,
  readLanding,
  readRsvps,
  readSongs,
  type EventItem,
  type GalleryItem,
  type LandingContent,
  type RsvpMap,
  type Song,
} from "@/lib/site-content"

function useSyncedContent<T>(read: () => T, fallback: T) {
  const [value, setValue] = useState<T>(fallback)

  useEffect(() => {
    const load = () => setValue(read())
    load()
    window.addEventListener("storage", load)
    window.addEventListener(SITE_CONTENT_EVENT, load)
    // ao voltar para a aba (ex.: editou no painel em outra aba)
    window.addEventListener("focus", load)
    return () => {
      window.removeEventListener("storage", load)
      window.removeEventListener(SITE_CONTENT_EVENT, load)
      window.removeEventListener("focus", load)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  return value
}

export function useSiteLanding(): LandingContent {
  return useSyncedContent(readLanding, DEFAULT_LANDING)
}

export function useSiteGallery(): GalleryItem[] {
  return useSyncedContent(readGallery, DEFAULT_GALLERY)
}

export function useSiteEvents(): EventItem[] {
  return useSyncedContent(readEvents, DEFAULT_EVENTS)
}

export function useSiteRsvps(): RsvpMap {
  return useSyncedContent(readRsvps, DEFAULT_RSVPS)
}

export function useSiteSongs(): Song[] {
  return useSyncedContent(readSongs, DEFAULT_SONGS)
}
