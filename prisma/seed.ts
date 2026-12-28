import "dotenv/config";

import { PrismaPg } from "@prisma/adapter-pg";
import { hash } from "bcryptjs";

import { classEvents, WEEK_DAYS } from "../data/calendar";
import { PrismaClient } from "../generated/prisma/client";
import { newPasswordSchema } from "../lib/validations/auth";

const CORDA_TO_COLOR: Record<string, string> = {
  verde: "green",
  azul: "blue",
  amarelo: "yellow",
  vermelho: "red",
  marrom: "pink",
};

function createClient() {
  const connectionString = process.env.DATABASE_URL;

  if (!connectionString) {
    throw new Error("DATABASE_URL não está configurada.");
  }

  return new PrismaClient({
    adapter: new PrismaPg({ connectionString }),
  });
}

function buildSeedEvents(professorId: string) {
  return classEvents.map((classEvent) => {
    const weekDay = WEEK_DAYS.find((day) => day.name === classEvent.day);
    const isoDate = weekDay?.iso ?? WEEK_DAYS[0].iso;

    const startTime = new Date(`${isoDate}T${classEvent.time}:00`);
    const endTime = new Date(`${isoDate}T${classEvent.duration}:00`);

    if (endTime <= startTime) {
      endTime.setDate(endTime.getDate() + 1);
    }

    const color = CORDA_TO_COLOR[classEvent.corda] ?? "green";

    return {
      title: classEvent.name,
      description: `${classEvent.instructor} • Corda ${classEvent.corda} • ${classEvent.day} ${classEvent.time} - ${classEvent.duration}`,
      startTime,
      endTime,
      color,
      category: classEvent.level,
      tags: [classEvent.corda, classEvent.level, classEvent.instructor],
      professorId,
    };
  });
}

async function main() {
  const prisma = createClient();

  try {
    const email = process.env.PROFESSOR_EMAIL?.trim().toLowerCase();
    const password = process.env.PROFESSOR_PASSWORD;
    const name = process.env.PROFESSOR_NAME?.trim() || "Professor";

    let professor = null as { id: string; email: string } | null;

    if (email && password) {
      const passwordCheck = newPasswordSchema.safeParse(password);
      if (!passwordCheck.success) {
        throw new Error(
          `PROFESSOR_PASSWORD: ${passwordCheck.error.issues[0].message}`,
        );
      }

      const passwordHash = await hash(password, 12);

      professor = await prisma.user.upsert({
        where: { email },
        update: {
          name,
          passwordHash,
          role: "PROFESSOR",
          active: true,
        },
        create: {
          name,
          email,
          passwordHash,
          role: "PROFESSOR",
          active: true,
        },
        select: { id: true, email: true },
      });

      console.log(`Professor garantido no banco: ${professor.email}`);
    } else {
      professor = await prisma.user.findFirst({
        where: { role: "PROFESSOR", active: true },
        select: { id: true, email: true },
      });

      if (!professor) {
        console.log(
          "Nenhum professor encontrado. Defina PROFESSOR_EMAIL e PROFESSOR_PASSWORD ou rode `npm run professor:create -- --name ... --email ... --password ...`.",
        );
      }
    }

    if (!professor) return;

    const existingEvents = await prisma.classEvent.count({
      where: { professorId: professor.id },
    });

    if (existingEvents === 0) {
      const events = buildSeedEvents(professor.id);
      await prisma.classEvent.createMany({ data: events });
      console.log(`${events.length} aulas iniciais criadas para ${professor.email}.`);
    } else {
      console.log("Agenda já possui aulas; seed de eventos ignorado.");
    }
  } finally {
    await prisma.$disconnect();
  }
}

main().catch((error) => {
  console.error("Falha no seed:", error);
  process.exit(1);
});
