import { z } from "zod";

import { AREAS, LEVELS, type Area } from "@/lib/auth/permissions";

const level = z.enum(LEVELS).default("nenhum");

export const accessRoleSchema = z.object({
  name: z
    .string()
    .trim()
    .min(1, "Informe o nome do cargo.")
    .max(40, "O nome do cargo deve ter no máximo 40 caracteres.")
    .regex(/^[^<>\p{Cc}]+$/u, "O nome do cargo tem caracteres não permitidos."),
  permissions: z.strictObject(
    Object.fromEntries(AREAS.map((area) => [area, level])) as Record<Area, typeof level>,
  ),
});
