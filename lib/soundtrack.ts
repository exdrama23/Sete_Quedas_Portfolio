import type { Song } from "@/lib/site-content"

export type Track = Pick<Song, "title" | "audio"> & Partial<Pick<Song, "artist" | "image">>

/** Faixas da trilha do site. Com a lista vazia, a bola de áudio e o aviso do carregamento não aparecem. */
export const SOUNDTRACK: Track[] = [
  {
    title: "Zum Zum Zum",
    audio: "https://res.cloudinary.com/xsypd83h/video/upload/v1798758692/sete-quedas/musicas/qrpyelsbhztwnuk9qsew.m4a",
  },
  {
    title: "Paranauê-Paraná",
    audio: "https://res.cloudinary.com/xsypd83h/video/upload/v1798758693/sete-quedas/musicas/e0xpkypatwqx0jx1hkb6.mp3",
  },
]
