import type { Song } from "@/lib/site-content"

export type Track = Pick<Song, "title" | "audio"> & Partial<Pick<Song, "artist" | "image">>

/** Faixas da trilha do site. Com a lista vazia, a bola de áudio e o aviso do carregamento não aparecem. */
export const SOUNDTRACK: Track[] = []
