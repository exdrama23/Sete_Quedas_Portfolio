import type { Song } from "@/lib/site-content"

export const MAX_IMPORT_SONGS = 200

export const AUDIO_MAX_FILE_BYTES = 20 * 1024 * 1024
export const AUDIO_UPLOAD_TYPES = [
  "audio/mpeg", "audio/mp3", "audio/wav", "audio/x-wav", "audio/ogg",
  "audio/mp4", "audio/x-m4a", "audio/aac", "audio/flac", "audio/x-flac",
]

export interface SongFiles {
  audioFile?: File
  imageFile?: File
}

export type NewSong = Omit<Song, "id" | "external"> & SongFiles

export type SongDraft = Pick<Song, "title" | "artist" | "year" | "style" | "image" | "audio" | "description"> & SongFiles

export interface CheckedSong {
  draft: SongDraft
  error: string | null
}

const text = (value: unknown) => (typeof value === "string" || typeof value === "number" ? String(value).trim() : "")

const fold = (value: unknown) =>
  String(value ?? "").normalize("NFD").replace(/\p{Diacritic}/gu, "").replace(/\s+/g, " ").trim().toLowerCase()

export function isHttpUrl(value: string) {
  try {
    const { protocol } = new URL(value)
    return (protocol === "http:" || protocol === "https:") && !/\s/.test(value)
  } catch {
    return false
  }
}

const nameKey = (s: Pick<Song, "title" | "artist">) => `${fold(s.title)}|${fold(s.artist)}`

/** `previous` é a música em edição: campos inalterados não são revalidados como duplicata. */
export function songError(
  draft: Pick<Song, "title" | "artist" | "audio">,
  existing: Song[],
  previous?: Song,
): string | null {
  if (!draft.title.trim()) return "Informe o título."
  const audio = draft.audio.trim()
  if (audio && !isHttpUrl(audio)) return "URL de áudio inválida (use http ou https)."
  const others = existing.filter((s) => s.id !== previous?.id)
  if ((!previous || nameKey(previous) !== nameKey(draft)) && others.some((s) => nameKey(s) === nameKey(draft))) {
    return "Já existe uma música com este título e artista."
  }
  if (audio && audio !== previous?.audio && others.some((s) => String(s.audio ?? "").trim() === audio)) {
    return "Já existe uma música com esta URL de áudio."
  }
  return null
}

export function checkDrafts(drafts: SongDraft[], existing: Song[]): CheckedSong[] {
  const accepted = [...existing]
  return drafts.map((draft, i) => {
    const error = songError(draft, accepted)
    if (!error) accepted.push({ ...draft, id: `novo-${i}`, published: false, rights: false })
    return { draft, error }
  })
}

const emptyDraft: SongDraft = { title: "", artist: "", year: "", style: "", image: "", audio: "", description: "" }

/** Uma faixa por linha: título - artista - URL de áudio. */
export function parseSongLines(input: string): SongDraft[] {
  return input
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter(Boolean)
    .map((line) => {
      const url = line.match(/[a-z][a-z0-9+.-]*:\/\/\S+$|www\.\S+$/i)?.[0] ?? ""
      const parts = line
        .slice(0, line.length - url.length)
        .split(/\s+[-–—](?:\s+|$)|\s*[|;\t]\s*/)
        .map((p) => p.trim())
        .filter(Boolean)
      // três campos sem URL reconhecida: o último é uma URL inválida
      const audio = url || (parts.length >= 3 ? parts.pop()! : "")
      const [title = "", ...rest] = parts
      return { ...emptyDraft, title, artist: rest.join(" - "), audio }
    })
}

function pick(item: Record<string, unknown>, keys: string[]) {
  for (const key of keys) {
    const value = item[key]
    const found = text(value) || (value && typeof value === "object" ? text((value as { name?: unknown }).name) : "")
    if (found) return found
  }
  return ""
}

/** Aceita uma lista ou um objeto que contenha a lista em uma das chaves conhecidas. */
export function parseSongJson(data: unknown): SongDraft[] {
  const root = data as Record<string, unknown> | null
  const list = Array.isArray(data)
    ? data
    : ["songs", "tracks", "musicas", "faixas", "items", "data", "results"].map((k) => root?.[k]).find(Array.isArray)
  if (!list) throw new Error("O JSON não contém uma lista de faixas.")

  return list
    .filter((x): x is Record<string, unknown> => !!x && typeof x === "object")
    .map((item) => {
      const image = pick(item, ["image", "imagem", "cover", "capa", "thumbnail", "artworkUrl100"])
      return {
        title: pick(item, ["title", "titulo", "título", "name", "nome", "trackName"]),
        artist: pick(item, ["artist", "artista", "artistName", "author", "autor"]),
        year: pick(item, ["year", "ano", "releaseDate"]).slice(0, 4),
        style: pick(item, ["style", "estilo", "genre", "genero", "gênero", "primaryGenreName"]),
        image: isHttpUrl(image) ? image : "",
        audio: pick(item, ["audio", "audioUrl", "audio_url", "url", "previewUrl", "preview_url", "preview", "src"]),
        description: pick(item, ["description", "descricao", "descrição"]),
      }
    })
}
