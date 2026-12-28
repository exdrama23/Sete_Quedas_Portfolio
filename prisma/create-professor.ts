import "dotenv/config";

import { PrismaPg } from "@prisma/adapter-pg";
import { hash } from "bcryptjs";

import { PrismaClient } from "../generated/prisma/client";
import { newPasswordSchema } from "../lib/validations/auth";

function readArg(flag: string): string | undefined {
  const index = process.argv.indexOf(flag);
  if (index === -1) return undefined;
  return process.argv[index + 1];
}

function createClient() {
  const connectionString = process.env.DATABASE_URL;

  if (!connectionString) {
    throw new Error("DATABASE_URL não está configurada.");
  }

  return new PrismaClient({
    adapter: new PrismaPg({ connectionString }),
  });
}

async function main() {
  const name =
    readArg("--name")?.trim() || process.env.PROFESSOR_NAME?.trim() || "";
  const email = (
    readArg("--email")?.trim() ||
    process.env.PROFESSOR_EMAIL?.trim() ||
    ""
  ).toLowerCase();
  const password =
    readArg("--password") ?? process.env.PROFESSOR_PASSWORD ?? "";

  if (!name || !email || !password) {
    throw new Error(
      "Uso: npm run professor:create -- --name \"Nome\" --email professor@exemplo.com --password \"senha-forte\"",
    );
  }

  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    throw new Error("E-mail inválido.");
  }

  const passwordCheck = newPasswordSchema.safeParse(password);
  if (!passwordCheck.success) {
    throw new Error(passwordCheck.error.issues[0].message);
  }

  const prisma = createClient();

  try {
    const passwordHash = await hash(password, 12);
    const existing = await prisma.user.findUnique({ where: { email } });

    if (existing) {
      await prisma.user.update({
        where: { id: existing.id },
        data: {
          name,
          passwordHash,
          role: "PROFESSOR",
          active: true,
          tokenVersion: { increment: 1 },
        },
      });
    } else {
      await prisma.user.create({
        data: {
          name,
          email,
          passwordHash,
          role: "PROFESSOR",
          active: true,
        },
      });
    }

    console.log(`Professor ${existing ? "atualizado" : "criado"}: ${email}`);
  } finally {
    await prisma.$disconnect();
  }
}

main().catch((error) => {
  console.error("Falha ao criar professor:", error instanceof Error ? error.message : error);
  process.exit(1);
});
