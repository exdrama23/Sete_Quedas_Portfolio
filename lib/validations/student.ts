import { z } from "zod";

import { emailSchema } from "./auth";

export const createStudentSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, "O nome deve ter ao menos 2 caracteres.")
    .max(120, "O nome deve ter no máximo 120 caracteres."),
  email: emailSchema,
  password: z
    .string()
    .min(8, "A senha inicial deve ter ao menos 8 caracteres.")
    .max(72, "A senha deve ter no máximo 72 caracteres."),
  accessRoleId: z.string({ error: "Selecione um cargo." }).min(1, "Selecione um cargo."),
});

export const updateStudentSchema = z
  .object({
    name: z
      .string()
      .trim()
      .min(2, "O nome deve ter ao menos 2 caracteres.")
      .max(120, "O nome deve ter no máximo 120 caracteres.")
      .optional(),
    email: emailSchema.optional(),
    password: z
      .string()
      .min(8, "A nova senha deve ter ao menos 8 caracteres.")
      .max(72, "A senha deve ter no máximo 72 caracteres.")
      .optional(),
    active: z.boolean().optional(),
    accessRoleId: z.string().min(1, "Selecione um cargo.").optional(),
  })
  .refine((data) => Object.keys(data).length > 0, {
    message: "Informe ao menos um campo para atualizar.",
  });
