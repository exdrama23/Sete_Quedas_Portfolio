import { destroyAudio, destroyImages, SONGS_FOLDER } from "@/lib/cloudinary";
import { HttpError } from "@/lib/http";
import { prisma } from "@/lib/prisma";
import type { Song } from "@/lib/site-content";
import type { Song as SongRecord } from "@/generated/prisma/client";

export const SONG_ORDER = [{ createdAt: "desc" as const }, { id: "asc" as const }];

export function toSongResponse(song: SongRecord): Song {
  const { id, title, artist, year, style, description, published, rights } = song;
  return {
    id,
    title,
    artist,
    year,
    style,
    description,
    published,
    rights,
    audio: song.audioUrl,
    image: song.imageUrl,
    external: Boolean(song.audioUrl) && !song.audioPublicId,
  };
}

/** Só guarda o publicId se ele for da pasta de músicas e corresponder à URL da Cloudinary. */
export function ownedPublicId(url: string, publicId?: string | null) {
  if (!publicId?.startsWith(`${SONGS_FOLDER}/`)) return null;
  return url.startsWith("https://res.cloudinary.com/") && url.includes(publicId) ? publicId : null;
}

export async function findOwnedSong(userId: string, id: string) {
  const song = await prisma.song.findFirst({ where: { id, createdById: userId } });
  if (!song) {
    throw new HttpError(404, "SONG_NOT_FOUND", "Música não encontrada.");
  }
  return song;
}

type Assets = { audioPublicId?: string | null; imagePublicId?: string | null };

/** Apaga da Cloudinary os arquivos que nenhuma música usa mais. */
export async function destroyUnusedSongAssets({ audioPublicId, imagePublicId }: Assets) {
  if (audioPublicId && !(await prisma.song.count({ where: { audioPublicId } }))) {
    await destroyAudio(audioPublicId);
  }
  if (imagePublicId && !(await prisma.song.count({ where: { imagePublicId } }))) {
    await destroyImages([imagePublicId]);
  }
}
