import { z } from "zod";

import { isHttpUrl, MAX_IMPORT_SONGS } from "@/lib/song-import";

const text = (max: number) => z.string().trim().max(max, `Texto acima de ${max} caracteres.`);
const url = text(2000).refine((value) => !value || isHttpUrl(value), "Informe uma URL http ou https válida.");

const fields = {
  title: text(200).min(1, "Informe o título."),
  artist: text(200),
  year: text(10),
  style: text(80),
  description: text(2000),
  audio: url,
  audioPublicId: text(300).nullish(),
  image: url,
  imagePublicId: text(300).nullish(),
  rights: z.boolean(),
  published: z.boolean(),
};

const songSchema = z.object({
  ...fields,
  artist: fields.artist.default(""),
  year: fields.year.default(""),
  style: fields.style.default(""),
  description: fields.description.default(""),
  audio: fields.audio.default(""),
  image: fields.image.default(""),
  rights: fields.rights.default(false),
  published: fields.published.default(true),
});

export const songsCreateSchema = z.object({
  songs: z.array(songSchema).min(1).max(MAX_IMPORT_SONGS),
});

export const songUpdateSchema = z.object(fields).partial();
