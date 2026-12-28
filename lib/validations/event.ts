import { z } from "zod";

import { MAX_EVENT_IMAGES } from "@/lib/event-types";

export const EVENT_COLORS = [
  "blue",
  "green",
  "orange",
  "red",
  "pink",
  "purple",
  "yellow",
  "emerald",
] as const;

const eventImageSchema = z.object({
  url: z.url({ protocol: /^https$/, error: "Use uma URL https." }).max(500),
  publicId: z.string().max(200).optional(),
});

// Sem default: campo ausente no PATCH preserva o que está gravado.
const eventFields = z
  .object({
    title: z
      .string()
      .trim()
      .min(1, "Informe o título da aula.")
      .max(120, "O título deve ter no máximo 120 caracteres."),
    description: z
      .string()
      .trim()
      .max(1000, "A descrição deve ter no máximo 1000 caracteres.")
      .optional()
      .default(""),
    startTime: z.coerce.date({ message: "Data/hora de início inválida." }),
    endTime: z.coerce.date({ message: "Data/hora de término inválida." }),
    color: z.enum(EVENT_COLORS, { message: "Cor inválida." }),
    category: z
      .string()
      .trim()
      .min(1, "Informe a categoria.")
      .max(60, "A categoria deve ter no máximo 60 caracteres."),
    tags: z
      .array(z.string().trim().min(1).max(40))
      .max(12, "Use no máximo 12 tags.")
      .optional()
      .default([]),
    published: z.boolean().optional(),
    location: z.string().trim().max(160, "O local deve ter no máximo 160 caracteres.").optional(),
    images: z
      .array(eventImageSchema)
      .max(MAX_EVENT_IMAGES, `Use no máximo ${MAX_EVENT_IMAGES} imagens.`)
      .optional(),
    capacity: z.number().int().positive().max(100_000).nullable().optional(),
  });

const endsAfterStart = (data: { startTime: Date; endTime: Date }) => data.endTime > data.startTime;
const endsAfterStartError = {
  message: "O horário de término deve ser posterior ao de início.",
  path: ["endTime"],
};

export const eventInputSchema = eventFields.refine(endsAfterStart, endsAfterStartError);

export const eventCreateSchema = eventFields
  .extend({ kind: z.enum(["AULA", "EVENTO"]).optional() })
  .refine(endsAfterStart, endsAfterStartError);

export const rsvpInputSchema = z.object({
  name: z
    .string({ error: "Nome inválido." })
    .transform((value) => value.replace(/\s+/g, " ").trim())
    .pipe(
      z
        .string()
        .max(80, "O nome deve ter no máximo 80 caracteres.")
        .regex(/^[^<>\p{C}]*$/u, "Nome inválido."),
    )
    .optional()
    .default(""),
});

/** Eventos levam marcas fixas para o calendário reconhecê-los. */
export const EVENTO_APPEARANCE = { tags: ["evento"], category: "Livre", color: "orange" };
