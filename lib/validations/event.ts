import { z } from "zod";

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

export const eventInputSchema = z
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
  })
  .refine((data) => data.endTime > data.startTime, {
    message: "O horário de término deve ser posterior ao de início.",
    path: ["endTime"],
  });
