import { z } from "zod";

const emailSchema = z
  .string()
  .trim()
  .email("E-mail inválido.")
  .transform((value) => value.toLowerCase());

export const newPasswordSchema = z
  .string()
  .min(8, "A nova senha deve ter ao menos 8 caracteres.")
  .max(72, "A senha deve ter no máximo 72 caracteres.")
  .regex(/\p{L}/u, "A senha deve ter ao menos uma letra.")
  .regex(/\d/, "A senha deve ter ao menos um número.");

export const loginSchema = z.object({
  email: emailSchema,
  password: z.string().min(1, "Informe a senha."),
});

export const changePasswordSchema = z.object({
  currentPassword: z.string().min(1, "Informe a senha atual."),
  newPassword: newPasswordSchema,
});

export { emailSchema };
