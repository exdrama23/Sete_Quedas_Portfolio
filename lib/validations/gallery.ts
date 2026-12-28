import { z } from "zod";

const name = z
  .string()
  .trim()
  .min(1, "Informe o nome da pasta.")
  .max(80, "O nome deve ter no máximo 80 caracteres.");

const alt = z
  .string()
  .trim()
  .min(1, "Informe a descrição da imagem.")
  .max(200, "A descrição deve ter no máximo 200 caracteres.");

export const folderCreateSchema = z.object({ name });

export const folderUpdateSchema = z.object({
  name: name.optional(),
  visible: z.boolean().optional(),
  move: z.enum(["up", "down"]).optional(),
});

export const imageCreateSchema = z.object({
  folderId: z.string().min(1),
  url: z.url({ protocol: /^https$/, message: "Informe uma URL https válida." }),
  alt,
});

export const imageUpdateSchema = z.object({
  alt: alt.optional(),
  visible: z.boolean().optional(),
});
